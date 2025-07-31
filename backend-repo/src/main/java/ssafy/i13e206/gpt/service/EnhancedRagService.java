package ssafy.i13e206.gpt.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.ai.document.Document;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;
import ssafy.i13e206.gpt.dto.InterviewQuestionRequest;
import ssafy.i13e206.gpt.dto.InterviewQuestionResponse;
import ssafy.i13e206.interview.entity.InterviewSet;
import ssafy.i13e206.interview.service.InterviewSetService;

import java.util.*;
import java.util.stream.Collectors;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;

@Slf4j
@Service
@RequiredArgsConstructor
public class EnhancedRagService {
    
    private final GmsDirectService gmsDirectService;
    private final DocumentVectorService documentVectorService;
    private final InterviewSetService interviewSetService;
    private final MockChatService mockChatService;
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    /**
     * RAG를 활용한 맞춤형 면접 질문 생성
     */
    public Mono<InterviewQuestionResponse> generateInterviewQuestions(InterviewQuestionRequest request) {
        return Mono.fromSupplier(() -> {
            long startTime = System.currentTimeMillis();
            
            try {
                // 1. InterviewSet 조회
                InterviewSet interviewSet = interviewSetService.getById(request.getInterviewSetUuid());
                
                // 2. 문서들을 벡터 스토어에 저장 (없다면)
                ensureDocumentsInVectorStore(interviewSet);
                
                // 3. RAG 컨텍스트 구성
                String ragContext = buildRagContext(interviewSet, request);
                
                // 4. 면접 질문 생성 프롬프트 생성
                String prompt = createInterviewPrompt(interviewSet, ragContext, request);
                
                // 5. AI 모델을 통한 질문 생성
                String aiResponse;
                try {
                    aiResponse = gmsDirectService.callGmsChat(prompt);
                    log.info("GMS API 직접 호출 성공");
                } catch (Exception e) {
                    log.warn("GMS API 호출 실패, Mock 서비스 사용: {}", e.getMessage());
                    aiResponse = mockChatService.generateMockResponse(prompt);
                }
                
                // 6. 응답 파싱 및 구조화
                InterviewQuestionResponse response = parseAiResponse(aiResponse, interviewSet, request);
                response.setProcessingTimeMs(System.currentTimeMillis() - startTime);
                response.setGenerationMethod(request.getUseRag() ? "rag" : "simple");
                
                return response;
                
            } catch (Exception e) {
                log.error("RAG 기반 면접 질문 생성 실패: {}", request.getInterviewSetUuid(), e);
                throw new RuntimeException("면접 질문 생성에 실패했습니다.", e);
            }
        });
    }
    
    /**
     * 문서들이 벡터 스토어에 저장되어 있는지 확인하고, 없다면 저장
     */
    private void ensureDocumentsInVectorStore(InterviewSet interviewSet) {
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("interview_set_uuid", interviewSet.getInterviewSetsUuid());
        metadata.put("user_uuid", interviewSet.getResume().getUser().getUserUuid());
        
        // Resume 벡터화
        if (interviewSet.getResume() != null) {
            metadata.put("document_source", "resume");
            metadata.put("enterprise_name", interviewSet.getResume().getEnterpriseName());
            metadata.put("position", interviewSet.getResume().getPosition());
            
            documentVectorService.storeDocumentFromUrl(
                    interviewSet.getResume().getResumeUrl(),
                    "resume",
                    new HashMap<>(metadata)
            );
        }
        
        // Portfolio 벡터화
        if (interviewSet.getPortfolio() != null) {
            metadata.put("document_source", "portfolio");
            metadata.put("enterprise_name", interviewSet.getPortfolio().getEnterpriseName());
            metadata.put("position", interviewSet.getPortfolio().getPosition());
            
            documentVectorService.storeDocumentFromUrl(
                    interviewSet.getPortfolio().getPortfolioUrl(),
                    "portfolio",
                    new HashMap<>(metadata)
            );
        }
        
        // Script File 벡터화
        if (interviewSet.getScriptFile() != null) {
            metadata.put("document_source", "script");
            metadata.put("enterprise_name", interviewSet.getScriptFile().getEnterpriseName());
            metadata.put("position", interviewSet.getScriptFile().getPosition());
            
            documentVectorService.storeDocumentFromUrl(
                    interviewSet.getScriptFile().getScriptUrl(),
                    "script",
                    new HashMap<>(metadata)
            );
        }
    }
    
    /**
     * RAG 컨텍스트 구성
     */
    private String buildRagContext(InterviewSet interviewSet, InterviewQuestionRequest request) {
        if (!request.getUseRag()) {
            return "";
        }
        
        StringBuilder contextBuilder = new StringBuilder();
        
        // 1. 기본 직무 정보
        String jobQuery = String.format("%s %s %s", 
                interviewSet.getRecruit().getPosition(),
                interviewSet.getRecruit().getTask(),
                interviewSet.getRecruit().getCategorySub());
        
        // 2. 관련 문서 검색
        List<Document> relevantDocs = documentVectorService.searchSimilarDocuments(jobQuery, 5);
        
        if (!relevantDocs.isEmpty()) {
            contextBuilder.append("=== 관련 문서 정보 ===\n");
            for (Document doc : relevantDocs) {
                contextBuilder.append("문서 유형: ").append(doc.getMetadata().get("document_source")).append("\n");
                contextBuilder.append("내용: ").append(doc.getText().substring(0, Math.min(500, doc.getText().length()))).append("...\n\n");
            }
        }
        
        // 3. 기술/역량 관련 검색
        String skillQuery = String.format("기술 스킬 경험 프로젝트 %s", interviewSet.getRecruit().getPosition());
        List<Document> skillDocs = documentVectorService.searchSimilarDocuments(skillQuery, 3);
        
        if (!skillDocs.isEmpty()) {
            contextBuilder.append("=== 기술/경험 관련 정보 ===\n");
            for (Document doc : skillDocs) {
                contextBuilder.append("내용: ").append(doc.getText().substring(0, Math.min(300, doc.getText().length()))).append("...\n\n");
            }
        }
        
        return contextBuilder.toString();
    }
    
    /**
     * 면접 질문 생성 프롬프트 생성
     */
    private String createInterviewPrompt(InterviewSet interviewSet, String ragContext, InterviewQuestionRequest request) {
        String position = interviewSet.getRecruit().getPosition();
        String task = interviewSet.getRecruit().getTask();
        String enterpriseName = interviewSet.getRecruit().getEnterprise().getEnterpriseName();
        
        StringBuilder promptBuilder = new StringBuilder();
        
        promptBuilder.append("당신은 전문 면접관입니다. 다음 정보를 바탕으로 ")
                    .append(enterpriseName).append("의 ").append(position).append(" 직무에 적합한 ")
                    .append("맞춤형 면접 질문 ").append(request.getQuestionCount()).append("개를 생성해주세요.\n\n");
        
        promptBuilder.append("=== 채용 정보 ===\n")
                    .append("회사: ").append(enterpriseName).append("\n")
                    .append("직무: ").append(position).append("\n")
                    .append("업무: ").append(task).append("\n")
                    .append("카테고리: ").append(interviewSet.getRecruit().getCategorySub()).append("\n\n");
        
        if (!ragContext.isEmpty()) {
            promptBuilder.append(ragContext).append("\n");
        }
        
        promptBuilder.append("=== 질문 생성 가이드라인 ===\n")
                    .append("- 질문 유형: ").append(request.getQuestionType()).append("\n")
                    .append("- 난이도: ").append(request.getDifficulty()).append("\n")
                    .append("- 지원자의 이력서, 포트폴리오, 이전 면접 경험을 참고하여 개인화된 질문 생성\n")
                    .append("- 기술적 역량, 경험, 문제 해결 능력을 평가할 수 있는 실무적 질문 포함\n\n")
                    .append("각 질문은 다음 JSON 형식으로 응답해주세요:\n")
                    .append("{\n")
                    .append("  \"questions\": [\n")
                    .append("    {\n")
                    .append("      \"id\": \"q1\",\n")
                    .append("      \"type\": \"technical\",\n")
                    .append("      \"question\": \"질문 내용\",\n")
                    .append("      \"category\": \"카테고리\",\n")
                    .append("      \"difficulty\": \"medium\"\n")
                    .append("    }\n")
                    .append("  ]\n")
                    .append("}\n");
        
        return promptBuilder.toString();
    }
    
    /**
     * AI 응답 파싱 (간단한 구현)
     */
    private InterviewQuestionResponse parseAiResponse(String aiResponse, InterviewSet interviewSet, InterviewQuestionRequest request) {
        InterviewQuestionResponse response = new InterviewQuestionResponse();
        response.setInterviewSetUuid(request.getInterviewSetUuid());
        response.setCompanyName(interviewSet.getRecruit().getEnterprise().getEnterpriseName());
        response.setPosition(interviewSet.getRecruit().getPosition());
        
        // 실제로는 JSON 파싱이 필요하지만, 여기서는 간단한 구현
        List<InterviewQuestionResponse.Question> questions = new ArrayList<>();
        
        // AI 응답을 줄 단위로 분리하여 질문 추출 (임시 구현)
        String[] lines = aiResponse.split("\n");
        int questionCount = 0;
        
        for (String line : lines) {
            if (line.trim().startsWith("\"question\":") && questionCount < request.getQuestionCount()) {
                InterviewQuestionResponse.Question question = new InterviewQuestionResponse.Question();
                question.setId("q" + (questionCount + 1));
                question.setType("general");
                question.setQuestion(line.replaceAll("\"question\":\\s*\"", "").replaceAll("\".*", ""));
                question.setCategory("일반");
                question.setDifficulty(request.getDifficulty());
                question.setRelatedSources(Arrays.asList("resume", "portfolio", "script"));
                
                questions.add(question);
                questionCount++;
            }
        }
        
        // 응답이 파싱되지 않은 경우 기본 질문들 생성
        if (questions.isEmpty()) {
            for (int i = 1; i <= request.getQuestionCount(); i++) {
                InterviewQuestionResponse.Question question = new InterviewQuestionResponse.Question();
                question.setId("q" + i);
                question.setType("general");
                question.setQuestion("AI 생성된 질문 " + i + " (파싱 실패로 인한 기본 질문)");
                question.setCategory("일반");
                question.setDifficulty(request.getDifficulty());
                question.setRelatedSources(Arrays.asList("default"));
                
                questions.add(question);
            }
        }
        
        response.setQuestions(questions);
        return response;
    }
} 