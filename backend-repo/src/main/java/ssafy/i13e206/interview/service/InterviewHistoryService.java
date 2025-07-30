package ssafy.i13e206.interview.service;

import org.springframework.cache.annotation.Cacheable;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import ssafy.i13e206.files.entity.Portfolio;
import ssafy.i13e206.files.entity.Resume;
import ssafy.i13e206.files.entity.ScriptFile;
import ssafy.i13e206.files.repository.PortfolioRepository;
import ssafy.i13e206.files.repository.ResumeRepository;
import ssafy.i13e206.files.repository.ScriptRepository;
import ssafy.i13e206.interview.dto.InterviewHistoryResponseDto;
import ssafy.i13e206.interview.dto.InterviewHistorySummaryDto;
import ssafy.i13e206.interview.entity.Interview;
import ssafy.i13e206.interview.repository.InterviewRepository;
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
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;


@Service
@RequiredArgsConstructor
public class InterviewHistoryService {

    private final UserRepository userRepository;
    private final InterviewRepository interviewRepository;
    private final PortfolioRepository portfolioRepository;
    private final ResumeRepository resumeRepository;
    private final ScriptRepository scriptRepository;

    public InterviewHistoryResponseDto getInterviewHistory(String username) {
        User user = userRepository.findById(username)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        List<Interview> interviews = interviewRepository.findByUser(user);

        List<InterviewHistorySummaryDto> interviewHistorySummarys = interviews.stream()
                .map(interview -> InterviewHistorySummaryDto.builder()
                        .interviewUuid(interview.getInterviewUuid())
                        .InterviewType(interview.getInterviewType())
                        .createdAt(interview.getCreatedAt())
                        .finishedAt(interview.getFinishedAt())
                        .enterpriseName(interview.getInterviewSet().getRecruit().getEnterprise())
                        .position(interview.getInterviewSet().getRecruit().getPosition())
                        .build())
                .toList();

        int interviewMonthCnt = getInterviewMonthCount(user);

        InterviewHistoryResponseDto interviewHistoryResponseDto = InterviewHistoryResponseDto.builder()
                .totalCount(interviews.size())
                .thisMonthCount(interviewMonthCnt)
                .interviews(interviewHistorySummarys)
                .files(null)
                .build();

        return interviewHistoryResponseDto;

    }

    public int getInterviewMonthCount(User user) {
        LocalDate now = LocalDate.now();
        YearMonth currentMonth = YearMonth.from(now);
        LocalDateTime startOfMonth = currentMonth.atDay(1).atStartOfDay();
        LocalDateTime endOfMonth = currentMonth.atEndOfMonth().atTime(LocalTime.MAX);

        return interviewRepository.countByUserAndCreatedAtBetween(user, startOfMonth, endOfMonth);
    }

}
