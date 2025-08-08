package ssafy.i13e206.interview.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import ssafy.i13e206.company.entity.Recruit;
import ssafy.i13e206.company.repository.RecruitRepository;
import ssafy.i13e206.files.entity.Portfolio;
import ssafy.i13e206.files.entity.Resume;
import ssafy.i13e206.files.entity.ScriptFile;
import ssafy.i13e206.files.repository.PortfolioRepository;
import ssafy.i13e206.files.repository.ResumeRepository;
import ssafy.i13e206.files.repository.ScriptRepository;
import ssafy.i13e206.interview.dto.InterviewCreateRequestDto;
import ssafy.i13e206.interview.dto.InterviewCreateResponseDto;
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

    public InterviewCreateResponseDto createInterview(String userUuid, InterviewCreateRequestDto requestDto) {
        User user = userRepository.findById(userUuid)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        Resume resume = resumeRepository.findByResumeUuid(requestDto.getResumeUuid())
                .orElseThrow(() -> new IllegalArgumentException("이력서를 찾을 수 없습니다."));

        Recruit recruit = recruitRepository.findById(requestDto.getRecruitUuid())
                .orElseThrow(() -> new IllegalArgumentException("채용 공고를 찾을 수 없습니다."));

        Portfolio portfolio = (requestDto.getPortfolioUuid() != null)
                ? portfolioRepository.findById(requestDto.getPortfolioUuid()).orElse(null)
                : null;

        ScriptFile scriptFile = (requestDto.getScriptFileUuid() != null)
                ? scriptRepository.findById(requestDto.getScriptFileUuid()).orElse(null)
                : null;

        InterviewSet interviewSet = InterviewSet.builder()
                .interviewSetsUuid(UUID.randomUUID().toString())
                .resume(resume)
                .recruit(recruit)
                .portfolio(portfolio)
                .scriptFile(scriptFile)
                .interviewType(InterviewType.valueOf(requestDto.getInterviewType()))
                .build();
        interviewSetRepository.save(interviewSet);

        Interview interview = Interview.builder()
                .interviewUuid(UUID.randomUUID().toString())
                .interviewSet(interviewSet)
                .user(user)
                .interviewType(InterviewType.valueOf(requestDto.getInterviewType()))
                .createdAt(LocalDateTime.now())
                .build();
        interviewRepository.save(interview);

        // RAG 써서 생성해야 하지만, 구현이 안되어있으므로 Mock 객체 활용하여 질문 생성
        List<Question> generatedQuestions = createMockQuestions(interview);
        questionRepository.saveAll(generatedQuestions);

        List<InterviewCreateResponseDto.QuestionDto> questionDtos = generatedQuestions.stream()
                .map(q -> InterviewCreateResponseDto.QuestionDto.builder()
                        .questionUuid(q.getQuestionUuid())
                        .question(q.getQuestion())
                        .purpose(q.getPurpose())
                        .suggestedAnswer(q.getSuggestedAnswer())
                        .build())
                .collect(Collectors.toList());

        return InterviewCreateResponseDto.builder()
                .interviewUuid(interview.getInterviewUuid())
                .questions(questionDtos)
                .build();
    }

    private List<Question> createMockQuestions(Interview interview) {
        Question q1 = Question.builder()
                .questionUuid(UUID.randomUUID().toString())
                .interview(interview) // 연관된 Interview 객체
                .parent(null) // 초기 질문이므로 부모 없음
                .questionNumber(1) // 첫 번째 질문
                .question("가장 자신 있는 프로젝트에 대해 설명해 주세요.")
                .purpose("지원자의 기술적 경험과 실무 기여도를 평가하기 위함")
                .suggestedAnswer("SSAFY 부동산 플랫폼 프로젝트에서 백엔드를 맡아...")
                .build();

        Question q2 = Question.builder()
                .questionUuid(UUID.randomUUID().toString())
                .interview(interview) // 연관된 Interview 객체
                .parent(null) // 초기 질문이므로 부모 없음
                .questionNumber(2) // 두 번째 질문
                .question("협업 중 갈등 상황이 있었던 경험이 있나요?")
                .purpose("팀워크와 갈등 해결 능력, 커뮤니케이션 태도를 평가하기 위함")
                .suggestedAnswer("같은 프로젝트에서 프론트 개발자와 데이터 구조에 대한 이견이 있었습니다...")
                .build();

        return List.of(q1, q2);
    }
}
