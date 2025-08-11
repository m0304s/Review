package ssafy.i13e206.gpt.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import reactor.core.publisher.Mono;
import ssafy.i13e206.feedback.dto.ModelAnswerResult;
import ssafy.i13e206.feedback.dto.FeedbackSourceDto;
import ssafy.i13e206.files.entity.Portfolio;
import ssafy.i13e206.files.entity.Resume;
import ssafy.i13e206.files.entity.ScriptFile;
import ssafy.i13e206.interview.dto.InterviewQuestionResponseDto;
import ssafy.i13e206.interview.dto.PTProblemDto;
import ssafy.i13e206.interview.entity.InterviewSet;
import ssafy.i13e206.interview.entity.PTInterview;
import ssafy.i13e206.interview.entity.Question;
import ssafy.i13e206.interview.entity.enums.InterviewType;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;


@Slf4j
@Service
@RequiredArgsConstructor
public class GmsDirectService {

    private final RestTemplate gmsRestTemplate;
    private final ObjectMapper objectMapper;

    @Value("${spring.ai.openai.base-url}")
    private String baseUrl;

    @Value("${spring.ai.openai.api-key}")
    private String apiKey;

    @Value("${spring.ai.openai.chat.options.model}")
    private String chatModel;

    @Transactional(readOnly = true)
    public Mono<InterviewQuestionResponseDto> generateGeneralQuestions(InterviewSet interviewSet, List<Question> previousQuestions) {
        String ocrContext = buildOcrContext(interviewSet);
        String previousQuestionsContext = buildPreviousQuestionsContext(previousQuestions);
        String enterpriseName = interviewSet.getRecruit().getEnterprise().getEnterpriseName();
        String position = interviewSet.getRecruit().getPosition();
        String task = interviewSet.getRecruit().getTask();

        return Mono.fromSupplier(() -> {
            try {
                String prompt = createInterviewPromptWithExclusions(interviewSet, enterpriseName, position, task, ocrContext, previousQuestionsContext);
                String aiResponse = callGmsChat(prompt);
                log.info("GMS API 신규 질문 생성 성공");
                return parseAiResponse(aiResponse, interviewSet);
            } catch (Exception e) {
                log.error("신규 질문 생성 실패: interviewSetUuid={}", interviewSet.getInterviewSetsUuid(), e);
                throw new RuntimeException("신규 질문 생성에 실패했습니다.", e);
            }
        });
    }

    public String callGmsChat(String prompt) {
        String url = normalizeBaseUrl() + "/chat/completions";

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("Content-Type", "application/json; charset=UTF-8");
            headers.setBearerAuth(apiKey);

            Map<String, Object> body = new LinkedHashMap<>();
            body.put("model", chatModel);
            body.put("messages", List.of(
                    Map.of("role", "system", "content", "You are a helpful assistant."),
                    Map.of("role", "user", "content", prompt)
            ));

            String jsonBody = objectMapper.writeValueAsString(body);
            HttpEntity<String> request = new HttpEntity<>(jsonBody, headers);

            ResponseEntity<String> resp = gmsRestTemplate.exchange(url, HttpMethod.POST, request, String.class);

            JsonNode root = objectMapper.readTree(resp.getBody());
            JsonNode choices = root.path("choices");
            if (choices.isArray() && choices.size() > 0) {
                return choices.get(0).path("message").path("content").asText();
            }
            throw new IllegalStateException("choices가 비어있습니다.");
        } catch (Exception ex) {
            log.error("GMS Chat API 호출 실패", ex);
            throw new RuntimeException("GMS Chat API 호출 실패", ex);
        }
    }

    @Transactional(readOnly = true)
    public Mono<PTProblemDto> generatePtProblem(InterviewSet interviewSet) {
        String enterpriseName = interviewSet.getRecruit().getEnterprise().getEnterpriseName();
        String position = interviewSet.getRecruit().getPosition();
        String task = interviewSet.getRecruit().getTask();

        return Mono.fromSupplier(() -> {
            try {
                String prompt = createPtProblemPrompt(enterpriseName, position, task);
                String aiResponse = callGmsChat(prompt);
                log.info("GMS API PT 문제 생성 성공");
                return parsePtProblemResponse(aiResponse);
            } catch (Exception e) {
                log.error("PT 문제 생성 실패: interviewSetUuid={}", interviewSet.getInterviewSetsUuid(), e);
                throw new RuntimeException("PT 문제 생성에 실패했습니다.", e);
            }
        });
    }

    @Transactional(readOnly = true)
    public Mono<InterviewQuestionResponseDto> generatePTQuestions(PTInterview ptInterview) {
        String title = ptInterview.getTitle();
        String situation = ptInterview.getSituation();
        String enterpriseName = ptInterview.getInterview().getEnterpriseName();
        String position = ptInterview.getInterview().getPosition();
        InterviewSet interviewSet = ptInterview.getInterview().getInterviewSet();

        return Mono.fromSupplier(() -> {
            try {
                String prompt = createPtQuestionPrompt(title, situation, enterpriseName, position);
                String aiResponse = callGmsChat(prompt);
                log.info("GMS API PT 질문 생성 성공");
                return parseAiResponse(aiResponse, interviewSet);
            } catch (Exception e) {
                log.error("PT 질문 생성 실패: ptUuid={}", ptInterview.getPtUuid(), e);
                throw new RuntimeException("PT 질문 생성에 실패했습니다.", e);
            }
        });
    }

    @Transactional(readOnly = true)
    public Mono<ModelAnswerResult> generateModelAnswer(
            String question,            // 면접 질문(주질문)
            String transcript,          // 전사본
            String enterpriseName,      // 회사명
            String position,            // 직무명
            InterviewSet interviewSet
    ) {
        return Mono.fromSupplier(() -> {
            try {
                String jobContext = buildJobContext(enterpriseName, position);
                String prompt = createModelAnswerPrompt(question, transcript, jobContext, buildOcrContext(interviewSet));
                String aiResponse = callGmsChat(prompt);
                log.info("GMS API 모범답안 생성 성공");

                return parseModelAnswer(aiResponse);
            } catch (Exception e) {
                log.error("모범답안 생성 실패: company={}, position={}", enterpriseName, position, e);
                throw new RuntimeException("모범답안 생성에 실패했습니다.", e);
            }
        });
    }

    private String createInterviewPromptWithExclusions(InterviewSet interviewSet, String enterpriseName, String position, String task, String ocrContext, String previousQuestionsContext) {
        InterviewType interviewType = interviewSet.getInterviewType();
        String typeSpecificInstructions = "";
        if (interviewType == InterviewType.TENACITY) {
            typeSpecificInstructions = """
            === 면접 중점 평가 항목 (인성 면접) ===
            - 지원자의 가치관, 성격적 강점 및 약점이 회사의 인재상과 부합하는지 평가해주세요.
            - 자기소개서에 나타난 경험을 바탕으로, 협업 스타일, 갈등 해결 능력, 스트레스 관리 방식을 파고드는 질문을 해주세요.
            - 지원 동기의 진정성과 회사에 대한 이해도를 확인할 수 있는 질문을 포함해주세요.
            """;
        } else if (interviewType == InterviewType.JOB) {
            typeSpecificInstructions = """
            === 면접 중점 평가 항목 (직무 면접) ===
            - 포트폴리오와 이력서에 기재된 프로젝트 경험의 기술적 깊이를 검증해주세요.
            - 사용한 기술 스택(언어, 프레임워크, DB 등)에 대한 원리 수준의 이해도를 확인하는 질문을 해주세요.
            - 기술적 난관에 부딪혔을 때의 문제 해결 과정과, 왜 특정 기술이나 아키텍처를 선택했는지에 대한 이유를 묻는 질문을 포함해주세요.
            """;
        }

        return String.format("""
                당신은 %s의 '%s' 직무 채용을 위한 전문 면접관입니다. 이번 면접은 '%s' 유형입니다.
                아래 채용 정보, 지원자 자료, 그리고 이전에 했던 질문 목록을 모두 참고하여, 아직 다루지 않은 **새로운 주제**의 주질문 **정확히 1개**와 그에 대한 꼬리질문 **정확히 2개**를 생성해주세요.
                %s
                === 채용 정보 ===
                회사: %s
                직무: %s
                주요 업무: %s
                %s
                === 이전에 했던 질문 목록 (반드시 이 질문들과 다른 새로운 질문을 만들어주세요) ===
                %s
                === 질문 생성 지침 및 출력 형식 ===
                - 이전에 했던 질문들과 중복되지 않는, 새로운 주제나 경험에 대해 질문해주세요.
                - 주질문 1개와 그에 대한 followUps 배열로 꼬리질문 2개를 포함하여, 아래 예시와 동일한 JSON 형식으로만 출력해주세요.
                - 설명 텍스트 없이 순수 JSON 객체만 반환해야 합니다.
                
                === 출력 형식 예시 ===
                {
                  "questions": [
                    {
                      "id": "q1", "type": "technical", "question": "새로운 주질문 내용", "intent": "질문 의도", "category": "질문 분류", "difficulty": "medium", "rationale": "이 질문이 중요한 이유", "relatedSources": ["resume"],
                      "followUps": [
                        { "id": "q1_f1", "question": "첫 번째 꼬리질문 내용", "intent": "꼬리질문 의도 1", "rationale": "꼬리질문이 중요한 이유 1", "relatedSources": ["resume"] },
                        { "id": "q1_f2", "question": "두 번째 꼬리질문 내용", "intent": "꼬리질문 의도 2", "rationale": "꼬리질문이 중요한 이유 2", "relatedSources": ["portfolio"] }
                      ]
                    }
                  ]
                }
                """, enterpriseName, position, interviewType.name(), typeSpecificInstructions, enterpriseName, position, task, ocrContext, previousQuestionsContext);
    }

    private String createPtProblemPrompt(String enterpriseName, String position, String task) {
        return String.format("""
                당신은 %s의 '%s' 직무 팀장입니다.
                신입사원이 해결해야 할 현실적인 비즈니스 문제 또는 기술 과제를 PT 면접용으로 출제해주세요.
                
                === 채용 정보 ===
                회사: %s
                직무: %s
                주요 업무: %s

                === PT 문제 생성 지침 ===
                - 지원자가 자신의 문제 해결 능력과 직무 이해도를 보여줄 수 있는 구체적인 상황을 제시해주세요.
                - 아래 예시와 동일한 JSON 형식으로만 출력해주세요. 설명 텍스트는 섞지 마세요.

                === 출력 형식 예시 ===
                {
                  "title": "신규 서비스의 초기 사용자 확보를 위한 마케팅 전략 제안",
                  "situation": "최근 우리 회사는 20대 대학생을 타겟으로 하는 새로운 모바일 앱 'StudyBuddy'를 출시했습니다. 현재 앱 다운로드 수는 1,000회 미만으로 저조한 상황입니다. 당신은 이 서비스의 마케팅 담당자로서, 3개월 안에 활성 사용자 수를 5만 명으로 늘리기 위한 구체적인 실행 방안을 제시해야 합니다. 제한된 예산(1,000만 원)을 고려하여 가장 효율적인 전략을 제안해주세요."
                }
                """, enterpriseName, position, enterpriseName, position, task);
    }

    private String createPtQuestionPrompt(String title, String situation, String enterpriseName, String position) {
        return String.format("""
                당신은 %s의 '%s' 직무 채용을 위한 전문 면접관입니다.
                아래와 같은 PT(발표) 면접 문제를 지원자에게 제시한 상황입니다. 이제 지원자의 발표를 유도하고 핵심을 파악하기 위한 첫 질문을 생성해주세요.

                === 제시된 PT 문제 ===
                - 제목: %s
                - 상황: %s

                === 질문 생성 지침 ===
                - 지원자가 문제에 대한 자신의 해결 방안을 구조적으로 설명하도록 유도하는 **주질문 1개**를 만들어주세요.
                - 그 해결 방안의 구체적인 내용이나 예상되는 문제점을 파고드는 **꼬리질문 2개**를 함께 만들어주세요.
                - 아래 예시와 동일한 JSON 형식으로만 출력해야 하며, 다른 설명은 포함하지 마세요.

                === 출력 형식 예시 ===
                {
                  "questions": [
                    {
                      "id": "pt_q1", "type": "pt", "question": "이 문제 상황에 대해 어떻게 분석하셨고, 어떤 해결 방안을 구상하셨는지 개요를 먼저 설명해주시겠어요?", "intent": "문제 분석 능력 및 해결책 개요 파악", "category": "PT", "difficulty": "medium", "rationale": "지원자의 문제 이해도와 발표의 전체적인 구조를 파악하기 위함", "relatedSources": [],
                      "followUps": [
                        { "id": "pt_q1_f1", "question": "제안하신 해결 방안을 실행할 때 가장 큰 어려움은 무엇이라고 예상하시나요?", "intent": "리스크 분석 및 대응 능력 평가", "rationale": "현실적인 제약 조건과 문제 해결의 깊이를 확인", "relatedSources": [] },
                        { "id": "pt_q1_f2", "question": "그 해결 방안의 효과를 측정하기 위한 핵심 성과 지표(KPI)는 무엇으로 설정하시겠습니까?", "intent": "성과 측정 및 데이터 기반 사고 능력 평가", "rationale": "제안의 구체성과 측정 가능성을 확인", "relatedSources": [] }
                      ]
                    }
                  ]
                }
                """, enterpriseName, position, title, situation);
    }

    private String createModelAnswerPrompt(String question, String transcript,String jobContext, String ocrContext) {
        return String.format("""
        당신은 면접관입니다.
        아래 면접 질문과 지원자의 실제 답변 전사본을 참고하여,
        해당 질문에 대한 모범답안을 작성하세요. 반드시 아래 JSON 형식만 반환하세요.

        === 면접 질문 ===
        %s

        === 지원자 답변 전사본 ===
        %s
        
        === 지원자 제출 자료 (OCR) ===
        %s
      
        === 직무/채용 맥락 ===
        %s
        
        === 작성 지침 ===
        - 분량: 공백 포함 300~500자, 한국어 존댓말, 가능하면 1개 단락으로 매끄럽게.
        - 상황-과제-행동-성과(STAR) 구조를 활용
        - 자연스럽고 설득력 있는 문장으로 작성
        - STAR(Situation-Task-Action-Result) 흐름 반영
        - 모호한 표현 지양, 명확하고 자연스러운 한국어로 작성
        - 지원자의 전사본에서 **강점은 살리고, 누락된 핵심은 보완**하여 제시
        - 반드시 아래 JSON 형식으로만 응답해야 하며, 다른 설명은 포함하지 마세요.
        - JSON 외 다른 텍스트를 절대 출력하지 마세요.
        
        === 인용(feedbackSources) 작성 규칙 ===
        **[DO] 반드시 지켜야 할 것:**
        - 배열 원소 형식: {"sourceType": "...", "citedContent": "..."}
        - `sourceType`은 `resume`, `portfolio`, `scriptFile` 중 하나여야 합니다.
        - `citedContent`는 **[제출 자료 원문 (OCR)]** 에서 가져온 **정확한 부분 문자열(exact substring)**이어야 합니다. (요약, 변경, 재구성 절대 금지)
        - `citedContent`는 "이력서 내용:", "포트폴리오 내용:", "답변 스크립트 내용:" 이라는 **라벨 바로 뒤의 텍스트**에서 가져와야 합니다.
        **[DON'T] 절대 하지 말아야 할 것:**
        - 원문에 없는 내용을 상상해서 인용하지 마세요.
        - **"내용 없음", "아무것도 한게 없습니다", "작성하지 않음", "해당 사항 없음"** 등 의미 없는 내용은 절대 인용하지 마세요.
        - OCR 자료에 해당 섹션(e.g., 포트폴리오)이 아예 없거나, 내용이 위와 같이 무의미할 경우, 해당 `sourceType`의 인용 객체는 `feedbackSources` 배열에 **포함시키지 마세요.**
        - 인용 가능 항목이 없다면 feedbackSources는 빈 배열([])을 출력(필드 생략 금지).
        
       [출력 형식 예시]
       **1. 성공 케이스 예시 (인용할 내용이 충분한 경우)**
       * 입력(OCR):
            이력서 내용: SW플랫폼/모빌리티 1 지망 도메인 Backend 개발...
            포트폴리오 내용: 팀 프로젝트에서 Spring Boot 기반 API 서버를 구축하고...
            * 출력(JSON):
                {
                    "modelAnswer": "(STAR 구조에 맞춰 작성된 모범 답안 본문...)",
                    "feedbackSources": [
                        {
                            "sourceType": "resume",
                            "citedContent": "SW플랫폼/모빌리티 1 지망 도메인 Backend 개발"
                        },
                        {
                            "sourceType": "portfolio",
                            "citedContent": "Spring Boot 기반 API 서버를 구축하고"
                        }
                    ]
                }
                 
       **2. 실패 케이스 예시 (인용할 내용이 없거나 무의미한 경우)**
            * 입력(OCR):
                이력서 내용: 안녕하세요 박진호입니다. 지원합니다.
                포트폴리오 내용: 아무것도 한게 없습니다.
                * 출력(JSON):
                    {
                        "modelAnswer": "(이력서의 부족한 내용을 바탕으로 구성된 모범 답안...)",
                        "feedbackSources": [
                            {
                                "sourceType": "resume",
                                "citedContent": "안녕하세요 박진호입니다. 지원합니다."
                            }
                        ]
                    }
        """, question, transcript, ocrContext, jobContext);
    }

    private PTProblemDto parsePtProblemResponse(String aiResponse) {
        try {
            String cleanedJson = extractJsonBlock(aiResponse);
            JsonNode root = objectMapper.readTree(cleanedJson);

            String title = root.path("title").asText("AI 제목 생성 실패");
            String situation = root.path("situation").asText("AI 상황 생성에 실패했습니다.");

            return PTProblemDto.builder()
                    .title(title)
                    .situation(situation)
                    .build();
        } catch (Exception e) {
            log.warn("AI PT 문제 응답 파싱 실패: {}", e.getMessage());
            return PTProblemDto.builder()
                    .title("기본 PT 제목")
                    .situation("AI 응답 파싱에 실패하여 기본 상황이 제공됩니다.")
                    .build();
        }
    }

    private String buildOcrContext(InterviewSet interviewSet) {
        StringBuilder sb = new StringBuilder();
        Resume resume = interviewSet.getResume();
        Portfolio portfolio = interviewSet.getPortfolio();
        ScriptFile scriptFile = interviewSet.getScriptFile();

        sb.append("=== 지원자 자료 요약 (OCR 기반) ===\n");
        if (resume != null && resume.getOcrText() != null && !resume.getOcrText().isBlank()) {
            sb.append("이력서 내용: ").append(truncate(resume.getOcrText(), 1000)).append("\n\n");
        }
        if (portfolio != null && portfolio.getOcrText() != null && !portfolio.getOcrText().isBlank()) {
            sb.append("포트폴리오 내용: ").append(truncate(portfolio.getOcrText(), 1000)).append("\n\n");
        }
        if (scriptFile != null && scriptFile.getOcrText() != null && !scriptFile.getOcrText().isBlank()) {
            sb.append("답변 스크립트 내용: ").append(truncate(scriptFile.getOcrText(), 1000)).append("\n\n");
        }
        return sb.toString();
    }

    private String truncate(String text, int maxChars) {
        if (text == null) return "";
        return text.length() > maxChars ? text.substring(0, maxChars) + "..." : text;
    }

    private String buildPreviousQuestionsContext(List<Question> questions) {
        if (questions == null || questions.isEmpty()) {
            return "이전에 했던 질문이 없습니다.\n";
        }
        return questions.stream()
                .sorted(Comparator.comparingInt(Question::getQuestionNumber))
                .map(q -> {
                    String type = (q.getParent() == null) ? "주질문" : "꼬리질문";
                    return String.format("- %s (No.%d): %s", type, q.getQuestionNumber(), q.getQuestion());
                })
                .collect(Collectors.joining("\n"));
    }

    private InterviewQuestionResponseDto parseAiResponse(String aiResponse, InterviewSet interviewSet) {
        try {
            String cleanedJson = extractJsonBlock(aiResponse);
            JsonNode root = objectMapper.readTree(cleanedJson);
            JsonNode questionsNode = root.path("questions");

            if (questionsNode.isArray() && !questionsNode.isEmpty()) {
                JsonNode qNode = questionsNode.get(0);
                InterviewQuestionResponseDto.Question question = parseQuestionNode(qNode, "q_new");

                List<InterviewQuestionResponseDto.Question.FollowUp> followUps = new ArrayList<>();
                JsonNode followUpsNode = qNode.path("followUps").isMissingNode() ? qNode.path("follow_up") : qNode.path("followUps");
                if (followUpsNode.isArray()) {
                    int fidx = 1;
                    for (JsonNode fNode : followUpsNode) {
                        followUps.add(parseFollowUpNode(fNode, question.getId() + "_f" + fidx++));
                    }
                }
                question.setFollowUps(followUps);

                return InterviewQuestionResponseDto.builder()
                        .interviewSetUuid(interviewSet.getInterviewSetsUuid())
                        .questions(List.of(question))
                        .build();
            }
        } catch (Exception e) {
            log.warn("AI 응답 JSON 파싱 실패: {}", e.getMessage());
        }
        return createDefaultQuestionResponse(interviewSet);
    }

    private InterviewQuestionResponseDto.Question parseQuestionNode(JsonNode qNode, String defaultId) {
        return InterviewQuestionResponseDto.Question.builder()
                .id(getTextOrDefault(qNode, "id", defaultId))
                .type(getTextOrDefault(qNode, "type", "general"))
                .question(getTextOrDefault(qNode, "question", ""))
                .intent(getTextOrDefault(qNode, "intent", ""))
                .category(getTextOrDefault(qNode, "category", "일반"))
                .difficulty(getTextOrDefault(qNode, "difficulty", "medium"))
                .rationale(getTextOrDefault(qNode, "rationale", ""))
                .relatedSources(extractStringArrayVariant(qNode, "relatedSources", "related_sources"))
                .build();
    }

    private InterviewQuestionResponseDto.Question.FollowUp parseFollowUpNode(JsonNode fNode, String defaultId) {
        return InterviewQuestionResponseDto.Question.FollowUp.builder()
                .id(getTextOrDefault(fNode, "id", defaultId))
                .question(getTextOrDefault(fNode, "question", ""))
                .intent(getTextOrDefault(fNode, "intent", ""))
                .rationale(getTextOrDefault(fNode, "rationale", ""))
                .relatedSources(extractStringArrayVariant(fNode, "relatedSources", "related_sources"))
                .build();
    }

    private InterviewQuestionResponseDto createDefaultQuestionResponse(InterviewSet interviewSet) {
        InterviewQuestionResponseDto.Question question = InterviewQuestionResponseDto.Question.builder()
                .id("q_default")
                .question("AI 질문 생성에 실패했습니다. 이력서에서 가장 강조하고 싶은 경험은 무엇인가요?")
                .followUps(Collections.emptyList())
                .build();
        return InterviewQuestionResponseDto.builder()
                .interviewSetUuid(interviewSet.getInterviewSetsUuid())
                .questions(List.of(question))
                .build();
    }

    private String extractJsonBlock(String raw) {
        if (raw == null) return "{}";
        Pattern fenced = Pattern.compile("```(?:json)?\\s*(\\{[\\s\\S]*?\\})\\s*```", Pattern.CASE_INSENSITIVE);
        Matcher m = fenced.matcher(raw);
        if (m.find()) return m.group(1);
        int first = raw.indexOf('{');
        int last = raw.lastIndexOf('}');
        return (first != -1 && last != -1 && last > first) ? raw.substring(first, last + 1) : "{}";
    }

    private String getTextOrDefault(JsonNode node, String field, String defaultValue) {
        return node.path(field).asText(defaultValue);
    }

    private List<String> extractStringArrayVariant(JsonNode node, String camelCase, String snakeCase) {
        JsonNode arrNode = node.path(camelCase).isMissingNode() ? node.path(snakeCase) : node.path(camelCase);
        List<String> result = new ArrayList<>();
        if (arrNode.isArray()) {
            for (JsonNode element : arrNode) {
                result.add(element.asText());
            }
        }
        return result;
    }

    private String normalizeBaseUrl() {
        return baseUrl != null && baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
    }

    private String buildJobContext(String enterpriseName, String position) {
        StringBuilder sb = new StringBuilder();
        if (enterpriseName != null && !enterpriseName.isBlank()) {
            sb.append("회사: ").append(enterpriseName).append("\n");
        }
        if (position != null && !position.isBlank()) {
            sb.append("직무: ").append(position).append("\n");
        }
        return sb.toString().trim();
    }

    private ModelAnswerResult parseModelAnswer(String aiResponse) {
        try {
            String cleanedJson = extractJsonBlock(aiResponse);
            JsonNode root = objectMapper.readTree(cleanedJson);

            String answer = root.path("modelAnswer").asText("").trim();

            List<FeedbackSourceDto> sources = new ArrayList<>();
            JsonNode sourcesNode = root.path("feedbackSources");

            if (sourcesNode.isArray()) {
                for (JsonNode sourceNode : sourcesNode) {
                    String type = sourceNode.path("sourceType").asText();
                    String cited = sourceNode.path("citedContent").asText();

                    // (선택) 화이트리스트 필터링
                    if (!type.isEmpty() && !cited.isEmpty()) {
                        sources.add(new FeedbackSourceDto(type, cited));
                    }
                }
            }

            return ModelAnswerResult.builder()
                    .modelAnswer(answer)
                    .feedbackSources(sources)   // ✅ DTO 리스트
                    .build();
        } catch (Exception e) {
            log.warn("모범답안 JSON 파싱 실패: {}", e.getMessage());
            return ModelAnswerResult.builder()
                    .modelAnswer("모범 답안 생성에 실패했습니다.")
                    .feedbackSources(Collections.emptyList())
                    .build();
        }
    }
}