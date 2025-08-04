package ssafy.i13e206.interview.service;

import jakarta.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import ssafy.i13e206.company.entity.Recruit;
import ssafy.i13e206.company.repository.RecruitRepository;
import ssafy.i13e206.files.entity.Portfolio;
import ssafy.i13e206.files.entity.Resume;
import ssafy.i13e206.files.entity.ScriptFile;
import ssafy.i13e206.files.repository.PortfolioRepository;
import ssafy.i13e206.files.repository.ResumeRepository;
import ssafy.i13e206.files.repository.ScriptRepository;
import ssafy.i13e206.gpt.service.GmsDirectService;
import ssafy.i13e206.interview.dto.InterviewCreateRequestDto;
import ssafy.i13e206.interview.dto.InterviewCreateResponseDto;
import ssafy.i13e206.interview.dto.InterviewQuestionResponseDto;
import ssafy.i13e206.interview.dto.RequestQuestionDto;
import ssafy.i13e206.interview.entity.Interview;
import ssafy.i13e206.interview.entity.InterviewSet;
import ssafy.i13e206.interview.entity.Question;
import ssafy.i13e206.interview.entity.enums.InterviewType;
import ssafy.i13e206.interview.repository.InterviewRepository;
import ssafy.i13e206.interview.repository.InterviewSetRepository;
import ssafy.i13e206.interview.repository.QuestionRepository;
import ssafy.i13e206.user.entity.User;
import ssafy.i13e206.user.repository.UserRepository;

@Service
@Slf4j
@RequiredArgsConstructor
public class InterviewService {
    private final UserRepository userRepository;
    private final PortfolioRepository portfolioRepository;
    private final ResumeRepository resumeRepository;
    private final ScriptRepository scriptRepository;
    private final RecruitRepository recruitRepository;
    private final InterviewSetRepository interviewSetRepository;
    private final InterviewRepository interviewRepository;
    private final QuestionRepository questionRepository;
    private final GmsDirectService gmsDirectService;

    public InterviewCreateResponseDto createInterview(String userUuid, InterviewCreateRequestDto requestDto) {
        User user = userRepository.findById(userUuid)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        Resume resume = resumeRepository.findByResumeUuid(requestDto.getResumeUuid())
                .orElseThrow(() -> new IllegalArgumentException("이력서를 찾을 수 없습니다."));

        Recruit recruit = recruitRepository.findById(requestDto.getRecruitUuid())
                .orElseThrow(() -> new IllegalArgumentException("채용 공고를 찾을 수 없습니다."));

        Portfolio portfolio = null;
        if (requestDto.getPortfolioUuid() != null) {
            portfolio = portfolioRepository.findById(requestDto.getPortfolioUuid())
                    .orElseThrow(() -> new IllegalArgumentException("포트폴리오를 찾을 수 없습니다."));
        }

        ScriptFile scriptFile = null;
        if (requestDto.getScriptFileUuid() != null) {
            scriptFile = scriptRepository.findById(requestDto.getScriptFileUuid())
                    .orElseThrow(() -> new IllegalArgumentException("스크립트 파일을 찾을 수 없습니다."));
        }

        if (requestDto.getInterviewType() == null || requestDto.getInterviewType().isBlank()) {
            throw new IllegalArgumentException("인터뷰 타입이 필요합니다.");
        }

        InterviewType interviewTypeEnum;
        try {
            interviewTypeEnum = InterviewType.valueOf(requestDto.getInterviewType());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("유효하지 않은 interviewType 입니다: " + requestDto.getInterviewType());
        }

        InterviewSet interviewSet = InterviewSet.builder()
                .interviewSetsUuid(UUID.randomUUID().toString())
                .resume(resume)
                .recruit(recruit)
                .portfolio(portfolio)
                .scriptFile(scriptFile)
                .interviewType(interviewTypeEnum)
                .build();
        interviewSetRepository.save(interviewSet);

        Interview interview = Interview.builder()
                .interviewUuid(UUID.randomUUID().toString())
                .interviewSet(interviewSet)
                .user(user)
                .enterpriseName(requestDto.getEnterpriseName())
                .position(requestDto.getPosition())
                .interviewType(interviewTypeEnum)
                .interviewCount(1)
                .createdAt(LocalDateTime.now())
                .build();
        interviewRepository.save(interview);

        return InterviewCreateResponseDto.builder()
                .interviewUuid(interview.getInterviewUuid())
                .build();
    }

    @Transactional
    public InterviewQuestionResponseDto generateQuestions(RequestQuestionDto requestQuestionDto) {
        long startTime = System.currentTimeMillis();

        Interview interview = interviewRepository.findById(requestQuestionDto.getInterviewUuid())
                .orElseThrow(() -> new IllegalArgumentException("생성된 인터뷰가 없습니다."));
        List<Question> previousQuestions = questionRepository.findByInterview_InterviewUuidOrderByQuestionNumber(requestQuestionDto.getInterviewUuid());

        InterviewQuestionResponseDto aiResponseDto = gmsDirectService.generateGeneralQuestions(interview.getInterviewSet(), previousQuestions).block();

        if (aiResponseDto == null || aiResponseDto.getQuestions() == null || aiResponseDto.getQuestions().isEmpty()) {
            throw new RuntimeException("AI로부터 유효한 질문을 생성하지 못했습니다.");
        }

        InterviewQuestionResponseDto finalResponse = saveAndMapAiResponse(interview, previousQuestions, aiResponseDto);

        long processingTime = System.currentTimeMillis() - startTime;
        finalResponse.setProcessingTimeMs(processingTime);

        return finalResponse;
    }

    private InterviewQuestionResponseDto saveAndMapAiResponse(Interview interview, List<Question> previousQuestions, InterviewQuestionResponseDto dtoFromAI) {
        int currentMaxQuestionNumber = previousQuestions.stream()
                .mapToInt(Question::getQuestionNumber)
                .max()
                .orElse(0);

        List<Question> newQuestionsToSave = new ArrayList<>();
        InterviewQuestionResponseDto.Question mainQuestionDtoFromAI = dtoFromAI.getQuestions().get(0);

        Question mainQuestionEntity = Question.builder()
                .questionUuid(UUID.randomUUID().toString())
                .interview(interview)
                .parent(null)
                .questionNumber(currentMaxQuestionNumber + 1)
                .question(mainQuestionDtoFromAI.getQuestion())
                .purpose(mainQuestionDtoFromAI.getIntent())
                .suggestedAnswer(mainQuestionDtoFromAI.getRationale())
                .build();
        newQuestionsToSave.add(mainQuestionEntity);

        List<InterviewQuestionResponseDto.Question.FollowUp> followUpsForResponse = new ArrayList<>();
        if (mainQuestionDtoFromAI.getFollowUps() != null) {
            int followUpIndex = 1;
            for (InterviewQuestionResponseDto.Question.FollowUp followUpDtoFromAI : mainQuestionDtoFromAI.getFollowUps()) {
                Question followUpEntity = Question.builder()
                        .questionUuid(UUID.randomUUID().toString())
                        .interview(interview)
                        .parent(mainQuestionEntity)
                        .questionNumber(currentMaxQuestionNumber + 1 + followUpIndex)
                        .question(followUpDtoFromAI.getQuestion())
                        .purpose(followUpDtoFromAI.getIntent())
                        .suggestedAnswer(followUpDtoFromAI.getRationale())
                        .build();
                newQuestionsToSave.add(followUpEntity);

                followUpsForResponse.add(InterviewQuestionResponseDto.Question.FollowUp.builder()
                        .id(followUpEntity.getQuestionUuid())
                        .question(followUpEntity.getQuestion())
                        .intent(followUpEntity.getPurpose())
                        .rationale(followUpEntity.getSuggestedAnswer())
                        .relatedSources(followUpDtoFromAI.getRelatedSources())
                        .build());
                followUpIndex++;
            }
        }

        questionRepository.saveAll(newQuestionsToSave);
        log.info("{}개의 새로운 질문이 인터뷰[{}]에 저장되었습니다.", newQuestionsToSave.size(), interview.getInterviewUuid());

        InterviewQuestionResponseDto.Question mainQuestionForResponse = InterviewQuestionResponseDto.Question.builder()
                .id(mainQuestionEntity.getQuestionUuid())
                .type(mainQuestionDtoFromAI.getType())
                .question(mainQuestionEntity.getQuestion())
                .intent(mainQuestionEntity.getPurpose())
                .category(mainQuestionDtoFromAI.getCategory())
                .difficulty(mainQuestionDtoFromAI.getDifficulty())
                .rationale(mainQuestionEntity.getSuggestedAnswer())
                .relatedSources(mainQuestionDtoFromAI.getRelatedSources())
                .followUps(followUpsForResponse)
                .build();

        return InterviewQuestionResponseDto.builder()
                .interviewSetUuid(dtoFromAI.getInterviewSetUuid())
                .questions(List.of(mainQuestionForResponse))
                .build();
    }
}
