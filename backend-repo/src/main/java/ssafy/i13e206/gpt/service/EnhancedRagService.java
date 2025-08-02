package ssafy.i13e206.gpt.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;
import ssafy.i13e206.gpt.dto.InterviewQuestionRequest;
import ssafy.i13e206.gpt.dto.InterviewQuestionResponse;
import ssafy.i13e206.interview.entity.InterviewSet;
import ssafy.i13e206.interview.service.InterviewSetService;
import ssafy.i13e206.files.entity.Resume;
import ssafy.i13e206.files.entity.Portfolio;
import ssafy.i13e206.files.entity.ScriptFile;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Service
@RequiredArgsConstructor
public class EnhancedRagService {

    private final GmsDirectService gmsDirectService;
    private final InterviewSetService interviewSetService;
    private final MockChatService mockChatService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * OCR 기반 면접 질문 생성 (주질문 1개 + 꼬리질문 2개)
     */
    public Mono<InterviewQuestionResponse> generateInterviewQuestions(InterviewQuestionRequest request) {
        return Mono.fromSupplier(() -> {
            long startTime = System.currentTimeMillis();
            try {
                InterviewSet interviewSet = interviewSetService.getById(request.getInterviewSetUuid());

                // OCR 텍스트들 취합
                String ocrContext = buildOcrContext(interviewSet);

                // 프롬프트 생성 (주질문 1개, 꼬리질문 2개)
                String prompt = createInterviewPrompt(interviewSet, ocrContext, request);

                String aiResponse;
                try {
                    aiResponse = gmsDirectService.callGmsChat(prompt);
                    log.info("GMS API 직접 호출 성공");
                } catch (Exception e) {
                    log.warn("GMS API 호출 실패, Mock 서비스 사용: {}", e.getMessage());
                    aiResponse = mockChatService.generateMockResponse(prompt);
                }

                InterviewQuestionResponse response = parseAiResponse(aiResponse, interviewSet, request);
                response.setProcessingTimeMs(System.currentTimeMillis() - startTime);
                response.setGenerationMethod("simple"); // rag 여부 별도 사용 안함

                return response;
            } catch (Exception e) {
                log.error("면접 질문 생성 실패: {}", request.getInterviewSetUuid(), e);
                throw new RuntimeException("면접 질문 생성에 실패했습니다.", e);
            }
        });
    }

    /**
     * OCR 텍스트 기반 컨텍스트 구성 (자기소개서 + 프로젝트 경험 요약 포함)
     */
    private String buildOcrContext(InterviewSet interviewSet) {
        StringBuilder sb = new StringBuilder();

        Resume resume = interviewSet.getResume();
        Portfolio portfolio = interviewSet.getPortfolio();
        ScriptFile scriptFile = interviewSet.getScriptFile();

        sb.append("=== 지원자 자료 요약 (OCR 기반) ===\n");

        if (resume != null && resume.getOcrText() != null && !resume.getOcrText().isBlank()) {
            sb.append("=== 이력서 내용 ===\n");
            sb.append(truncate(resume.getOcrText(), 3000)).append("\n\n");
        } else {
            sb.append("이력서 OCR 텍스트가 없습니다.\n\n");
        }

        if (portfolio != null && portfolio.getOcrText() != null && !portfolio.getOcrText().isBlank()) {
            sb.append("=== 포트폴리오 내용 ===\n");
            sb.append(truncate(portfolio.getOcrText(), 3000)).append("\n\n");
        } else {
            sb.append("포트폴리오 OCR 텍스트가 없습니다.\n\n");
        }

        if (scriptFile != null && scriptFile.getOcrText() != null && !scriptFile.getOcrText().isBlank()) {
            sb.append("=== 답변 스크립트 내용 ===\n");
            sb.append(truncate(scriptFile.getOcrText(), 3000)).append("\n\n");
        } else {
            sb.append("답변 스크립트 OCR 텍스트가 없습니다.\n\n");
        }

        return sb.toString();
    }

    private String truncate(String text, int maxChars) {
        if (text == null) return "";
        if (text.length() <= maxChars) return text;
        return text.substring(0, maxChars) + "...(생략)";
    }

    /**
     * 프롬프트 생성: OCR 기반 컨텍스트를 포함하여 주질문 1개, 꼬리질문 2개 요구
     */
    private String createInterviewPrompt(
            InterviewSet interviewSet,
            String ocrContext,
            InterviewQuestionRequest request
    ) {
        String enterpriseName = interviewSet.getRecruit().getEnterprise().getEnterpriseName();
        String position = interviewSet.getRecruit().getPosition();
        String task = interviewSet.getRecruit().getTask();
        String categorySub = interviewSet.getRecruit().getCategorySub();

        StringBuilder prompt = new StringBuilder();

        prompt.append("당신은 전문 면접관입니다. 아래 정보를 바탕으로 ")
                .append(enterpriseName).append("의 '").append(position).append("' 직무에 적합한 ")
                .append("맞춤형 면접 질문을 생성해주세요. ")
                .append("지원자가 제출한 문서(이력서, 포트폴리오, 답변 스크립트)의 OCR 내용을 분석하여 ")
                .append("자기소개서와 프로젝트 경험을 깊게 파고드는 주질문 **정확히 1개**를 만들고, 그 주질문에 대한 꼬리질문(follow-up) **정확히 2개**를 작성해 주세요.\n\n");

        prompt.append("=== 채용 정보 ===\n")
                .append("회사: ").append(enterpriseName).append("\n")
                .append("직무: ").append(position).append("\n")
                .append("업무: ").append(task).append("\n")
                .append("카테고리: ").append(categorySub).append("\n\n");

        prompt.append("=== 지원자 OCR 컨텍스트 ===\n")
                .append(ocrContext).append("\n");

        prompt.append("다음 항목들을 반드시 파악해서 질문에 반영해주세요:\n")
                .append("1. 자기소개서에서 드러나는 가치관, 강점, 어려움을 극복한 경험\n")
                .append("2. 프로젝트 경험에서의 역할, 기여, 기술적 문제 해결 과정과 결과\n")
                .append("3. 해당 경험이 지원하는 직무와의 연관성\n\n");

        prompt.append("=== 질문 생성 지침 ===\n")
                .append("- 주질문은 정확히 1개 생성하세요.\n")
                .append("- 해당 주질문에 대해 followUps 배열로 꼬리질문 2개를 포함하세요.\n")
                .append("- 주질문/꼬리질문 각각에 대해 아래 항목을 모두 채우세요:\n")
                .append("    * question: 구체적인 질문 내용\n")
                .append("    * intent: 질문 의도 (무엇을 확인하려는지)\n")
                .append("    * category: 질문 분류 (예: 문제 해결, 협업)\n")
                .append("    * difficulty: 난이도 (easy, medium, hard 등)\n")
                .append("    * rationale: 왜 이 질문이 중요한지 설명\n")
                .append("    * relatedSources: 참고한 소스 종류 (예: resume, portfolio, script)\n\n");

        prompt.append("=== 출력 형식 예시 ===\n")
                .append("{\n")
                .append("  \"questions\": [\n")
                .append("    {\n")
                .append("      \"id\": \"q1\",\n")
                .append("      \"type\": \"technical\",\n")
                .append("      \"question\": \"최근 프로젝트에서 성능 병목을 발견했을 때 어떤 지표를 먼저 확인했습니까?\",\n")
                .append("      \"intent\": \"지원자의 원인 분석 능력 파악\",\n")
                .append("      \"category\": \"문제 해결\",\n")
                .append("      \"difficulty\": \"medium\",\n")
                .append("      \"rationale\": \"지원자의 실무적 문제 탐지와 판단 근거를 이해하기 위함\",\n")
                .append("      \"relatedSources\": [\"resume\", \"script\"],\n")
                .append("      \"followUps\": [\n")
                .append("        {\n")
                .append("          \"id\": \"q1_f1\",\n")
                .append("          \"question\": \"그 병목 문제를 발견하기 위해 어떤 지표를 우선적으로 보셨나요?\",\n")
                .append("          \"intent\": \"지원자의 지표 선택 기준을 이해\",\n")
                .append("          \"category\": \"문제 해결\",\n")
                .append("          \"difficulty\": \"easy\",\n")
                .append("          \"rationale\": \"문제 인식의 깊이를 파악하기 위함\",\n")
                .append("          \"relatedSources\": [\"resume\"]\n")
                .append("        },\n")
                .append("        {\n")
                .append("          \"id\": \"q1_f2\",\n")
                .append("          \"question\": \"그 병목을 줄이기 위해 어떤 대안을 고려했고, 왜 최종 선택한 방법을 사용했나요?\",\n")
                .append("          \"intent\": \"지원자의 대안 평가 및 결정 근거 이해\",\n")
                .append("          \"category\": \"문제 해결\",\n")
                .append("          \"difficulty\": \"medium\",\n")
                .append("          \"rationale\": \"선택의 합리성을 파악하기 위함\",\n")
                .append("          \"relatedSources\": [\"script\"]\n")
                .append("        }\n")
                .append("      ]\n")
                .append("    }\n")
                .append("  ]\n")
                .append("}\n\n");

        prompt.append("모델이 필드명을 일부 변형해도 괜찮으니 (예: follow_up, related_sources 등), ")
                .append("누락된 항목은 빈 문자열이나 빈 배열로 채워서 반환해주세요. ")
                .append("출력은 반드시 순수 JSON 구조만 사용하고, 설명 텍스트를 섞지 마세요.");

        return prompt.toString();
    }

    /**
     * AI 응답 파싱: JSON 블록 추출 + 객체 매핑 (주질문 1개 + 각각 followUp 2개)
     */
    private InterviewQuestionResponse parseAiResponse(String aiResponse, InterviewSet interviewSet, InterviewQuestionRequest request) {
        InterviewQuestionResponse response = new InterviewQuestionResponse();
        response.setInterviewSetUuid(request.getInterviewSetUuid());
        response.setCompanyName(interviewSet.getRecruit().getEnterprise().getEnterpriseName());
        response.setPosition(interviewSet.getRecruit().getPosition());

        List<InterviewQuestionResponse.Question> questions = new ArrayList<>();

        try {
            String cleaned = extractJsonBlock(aiResponse);
            JsonNode root = objectMapper.readTree(cleaned);
            JsonNode questionsNode = root.path("questions");
            if (questionsNode.isArray()) {
                int idx = 1;
                for (JsonNode qNode : questionsNode) {
                    if (!questions.isEmpty()) break; // 정확히 1개만
                    InterviewQuestionResponse.Question question = new InterviewQuestionResponse.Question();
                    question.setId(getTextOrDefault(qNode, "id", "q" + idx));
                    question.setType(getTextOrDefault(qNode, "type", "general"));
                    question.setQuestion(getTextOrDefault(qNode, "question", ""));
                    question.setIntent(getTextOrDefault(qNode, "intent", ""));
                    question.setCategory(getTextOrDefault(qNode, "category", "일반"));
                    question.setDifficulty(getTextOrDefault(qNode, "difficulty", request.getDifficulty()));
                    question.setRationale(getTextOrDefault(qNode, "rationale", ""));
                    List<String> sources = extractStringArrayVariant(qNode, "relatedSources", "related_sources");
                    if (sources.isEmpty()) {
                        sources = List.of("resume", "portfolio", "script");
                    }
                    question.setRelatedSources(sources);

                    // followUps (최대 2개) 파싱
                    List<InterviewQuestionResponse.Question.FollowUp> followUps = new ArrayList<>();
                    JsonNode followUpsNode = qNode.path("followUps");
                    if (!followUpsNode.isArray() || followUpsNode.isEmpty()) {
                        followUpsNode = qNode.path("follow_up");
                    }
                    if (followUpsNode.isArray()) {
                        int fidx = 1;
                        for (JsonNode fNode : followUpsNode) {
                            if (followUps.size() >= 2) break; // 최대 2개
                            InterviewQuestionResponse.Question.FollowUp fu = new InterviewQuestionResponse.Question.FollowUp();
                            fu.setId(getTextOrDefault(fNode, "id", question.getId() + "_f" + fidx));
                            fu.setQuestion(getTextOrDefault(fNode, "question", ""));
                            fu.setIntent(getTextOrDefault(fNode, "intent", ""));
                            fu.setRationale(getTextOrDefault(fNode, "rationale", ""));
                            List<String> fuSources = extractStringArrayVariant(fNode, "relatedSources", "related_sources");
                            if (fuSources.isEmpty()) {
                                fuSources = List.of("resume", "portfolio", "script");
                            }
                            fu.setRelatedSources(fuSources);
                            followUps.add(fu);
                            fidx++;
                        }
                    }
                    question.setFollowUps(followUps);

                    questions.add(question);
                    idx++;
                }
            }
        } catch (Exception e) {
            String snippet = aiResponse != null && aiResponse.length() > 1000
                    ? aiResponse.substring(0, 500) + " ... " + aiResponse.substring(aiResponse.length() - 500)
                    : aiResponse;
            log.warn("AI 응답 JSON 파싱 실패: {}. 원본 응답 일부: {}", e.getMessage(), snippet);
        }

        if (questions.isEmpty()) {
            InterviewQuestionResponse.Question question = new InterviewQuestionResponse.Question();
            question.setId("q1");
            question.setType("general");
            question.setQuestion("AI 생성된 질문 1 (파싱 실패로 인한 기본 질문)");
            question.setCategory("일반");
            question.setDifficulty(request.getDifficulty());
            question.setRelatedSources(Arrays.asList("default"));
            question.setIntent("");
            question.setRationale("");
            question.setFollowUps(Collections.emptyList());
            questions.add(question);
        }

        response.setQuestions(questions);
        return response;
    }

    private String extractJsonBlock(String raw) {
        if (raw == null) return "";
        Pattern fenced = Pattern.compile("```(?:json)?\\s*(\\{[\\s\\S]*?\\})\\s*```", Pattern.CASE_INSENSITIVE);
        Matcher m = fenced.matcher(raw);
        if (m.find()) {
            return m.group(1);
        }
        int first = raw.indexOf('{');
        int last = raw.lastIndexOf('}');
        if (first != -1 && last != -1 && last > first) {
            return raw.substring(first, last + 1);
        }
        return raw;
    }

    private String getTextOrDefault(JsonNode node, String field, String defaultValue) {
        JsonNode v = node.get(field);
        if (v != null && !v.isNull()) {
            if (v.isTextual()) return v.asText();
            else return v.toString();
        }
        return defaultValue;
    }

    private List<String> extractStringArrayVariant(JsonNode node, String camelCase, String snakeCase) {
        JsonNode arr = node.path(camelCase);
        if (!arr.isArray() || arr.isEmpty()) {
            arr = node.path(snakeCase);
        }
        List<String> result = new ArrayList<>();
        if (arr.isArray()) {
            for (JsonNode elm : arr) {
                if (elm.isTextual()) result.add(elm.asText());
            }
        }
        return result;
    }
}
