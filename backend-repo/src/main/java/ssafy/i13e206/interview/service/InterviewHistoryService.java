package ssafy.i13e206.interview.service;

import org.springframework.cache.annotation.Cacheable;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import ssafy.i13e206.company.entity.Enterprise;
import ssafy.i13e206.company.entity.Recruit;
import ssafy.i13e206.files.constant.FileType;
import ssafy.i13e206.files.dto.response.FileListResponseDto;
import ssafy.i13e206.files.entity.Portfolio;
import ssafy.i13e206.files.entity.Resume;
import ssafy.i13e206.files.entity.ScriptFile;
import ssafy.i13e206.files.repository.PortfolioRepository;
import ssafy.i13e206.files.repository.ResumeRepository;
import ssafy.i13e206.files.repository.ScriptRepository;
import ssafy.i13e206.interview.dto.InterviewHistoryDocumentDto;
import ssafy.i13e206.interview.dto.InterviewHistoryResponseDto;
import ssafy.i13e206.interview.dto.InterviewHistorySummaryDto;
import ssafy.i13e206.interview.entity.Interview;
import ssafy.i13e206.interview.entity.InterviewSet;
import ssafy.i13e206.interview.repository.InterviewRepository;
import ssafy.i13e206.interview.repository.InterviewSetRepository;
import ssafy.i13e206.user.constant.LoginType;
import ssafy.i13e206.user.dto.response.FileDto;
import ssafy.i13e206.user.dto.response.MyPageResponseDto;
import ssafy.i13e206.user.dto.response.ProfileDto;
import ssafy.i13e206.user.entity.User;
import ssafy.i13e206.user.repository.UserRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;


@Service
@RequiredArgsConstructor
public class InterviewHistoryService {

    private final UserRepository userRepository;
    private final InterviewRepository interviewRepository;

    public InterviewHistoryResponseDto getInterviewHistory(String username) {
        User user = userRepository.findById(username)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        List<Interview> interviews = interviewRepository.findInterviewsWithDetailsByUser(user);

        List<InterviewHistorySummaryDto> interviewSummaries = interviews.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());

        int totalCount = interviewSummaries.size();

        YearMonth currentMonth = YearMonth.now();
        long thisMonthCount = interviewSummaries.stream()
                .filter(summary -> {
                    LocalDateTime createdAt = summary.getCreatedAt();
                    return createdAt != null && YearMonth.from(createdAt).equals(currentMonth);
                })
                .count();

        return InterviewHistoryResponseDto.builder()
                .totalCount(totalCount)
                .thisMonthCount((int) thisMonthCount)
                .interviews(interviewSummaries)
                .build();
    }

    /**
     * Interview 엔티티를 InterviewHistorySummaryDto로 변환하는 헬퍼 메소드
     */
    private InterviewHistorySummaryDto convertToDto(Interview interview) {
        InterviewSet interviewSet = interview.getInterviewSet();
        Recruit recruit = interviewSet.getRecruit();

        List<InterviewHistoryDocumentDto> files = new ArrayList<>();

        // Resume 추가
        Resume resume = interviewSet.getResume();
        files.add(InterviewHistoryDocumentDto.builder()
                .fileUuid(resume.getResumeUuid())
                .fileType(FileType.RESUME)
                .fileUrl(resume.getResumeUrl())
                .build());

        // Portfolio 추가 (null 체크)
        if (interviewSet.getPortfolio() != null) {
            files.add(InterviewHistoryDocumentDto.builder()
                    .fileUuid(interviewSet.getPortfolio().getPortfolioUuid())
                    .fileType(FileType.PORTFOLIO)
                    .fileUrl(interviewSet.getPortfolio().getPortfolioUrl())
                    .build());
        }

        // ScriptFile 추가 (null 체크)
        if (interviewSet.getScriptFile() != null) {
            files.add(InterviewHistoryDocumentDto.builder()
                    .fileUuid(interviewSet.getScriptFile().getScriptFileUuid())
                    .fileType(FileType.SCRIPT)
                    .fileUrl(interviewSet.getScriptFile().getScriptUrl())
                    .build());
        }

        return InterviewHistorySummaryDto.builder()
                .interviewUuid(interview.getInterviewUuid())
                .InterviewType(interview.getInterviewType())
                .createdAt(interview.getCreatedAt())
                .finishedAt(interview.getFinishedAt())
                .enterpriseName(recruit.getEnterprise().getEnterpriseName())
                .position(recruit.getPosition())
                .questionCount(interview.getQuestions() != null ? interview.getQuestions().size() : 0)
                .files(files)
                .build();
    }

}
