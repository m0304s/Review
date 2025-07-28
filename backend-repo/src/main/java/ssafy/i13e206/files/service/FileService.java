package ssafy.i13e206.files.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import ssafy.i13e206.files.constant.FileType;
import ssafy.i13e206.files.dto.request.FileRequestDto;
import ssafy.i13e206.files.dto.response.FileResponseDto;
import ssafy.i13e206.files.entity.Portfolio;
import ssafy.i13e206.files.entity.Resume;
import ssafy.i13e206.files.entity.ScriptFile;
import ssafy.i13e206.files.repository.PortfolioRepository;
import ssafy.i13e206.files.repository.ResumeRepository;
import ssafy.i13e206.files.repository.ScriptRepository;
import ssafy.i13e206.global.util.S3Uploader;
import ssafy.i13e206.user.entity.User;
import ssafy.i13e206.user.repository.LocalLoginRepository;
import ssafy.i13e206.user.repository.UserRepository;

import java.io.IOException;
import java.net.URL;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FileService {

    private final ScriptRepository scriptRepository;
    private final ResumeRepository resumeRepository;
    private final PortfolioRepository portfolioRepository;
    private final UserRepository userRepository;
    private final LocalLoginRepository localLoginRepository;
    private final S3Uploader s3Uploader;

    @Transactional
    public FileResponseDto uploadAndSaveFile(
            MultipartFile file,
            FileRequestDto req,
            FileType fileType,
            UserDetails userDetails
    ) throws IOException {
        URL fileUrl = s3Uploader.uploadFile(
                file,
                req.getEnterpriseName(),
                req.getPosition(),
                fileType,
                userDetails
        );

        return saveFileMetadata(fileUrl, req, fileType, userDetails);
    }

    private User getUserFromUserDetails(UserDetails userDetails) {
        return userRepository.findByEmail(
                localLoginRepository.findById(userDetails.getUsername())
                        .orElseThrow(() -> new IllegalArgumentException("유효하지 않은 사용자입니다."))
                        .getUser()
                        .getEmail()
        );
    }

    private FileResponseDto saveFileMetadata(
            URL fileUrl,
            FileRequestDto req,
            FileType fileType,
            UserDetails userDetails
    ) {
        String fileUuid = UUID.randomUUID().toString();
        String uploadedAt = LocalDateTime.now().format(DateTimeFormatter.ISO_DATE_TIME);
        User user = getUserFromUserDetails(userDetails);

        switch (fileType) {
            case SCRIPT:
                ScriptFile scriptFile = ScriptFile.builder()
                        .scriptFileUuid(fileUuid)
                        .enterpriseName(req.getEnterpriseName())
                        .position(req.getPosition())
                        .scriptUrl(fileUrl.toString())
                        .scriptUploadedAt(LocalDateTime.parse(uploadedAt))
                        .user(user)
                        .build();
                scriptRepository.save(scriptFile);
                break;
            case RESUME:
                Resume resume = Resume.builder()
                        .resumeUuid(fileUuid)
                        .enterpriseName(req.getEnterpriseName())
                        .position(req.getPosition())
                        .resumeUrl(fileUrl.toString())
                        .resumeUploadedAt(LocalDateTime.parse(uploadedAt))
                        .user(user)
                        .build();
                resumeRepository.save(resume);
                break;
            case PORTFOLIO:
                Portfolio portfolio = Portfolio.builder()
                        .portfolioUuid(fileUuid)
                        .enterpriseName(req.getEnterpriseName())
                        .position(req.getPosition())
                        .portfolioUrl(fileUrl.toString())
                        .portfolioUploadedAt(LocalDateTime.parse(uploadedAt))
                        .user(user)
                        .build();
                portfolioRepository.save(portfolio);
                break;
            default:
                throw new IllegalArgumentException("지원하지 않는 파일 형식입니다: " + fileType);
        }

        return new FileResponseDto(fileUuid, fileUrl.toString(), uploadedAt);
    }
}