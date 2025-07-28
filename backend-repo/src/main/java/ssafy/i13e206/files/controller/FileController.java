package ssafy.i13e206.files.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import ssafy.i13e206.files.constant.FileType;
import ssafy.i13e206.files.dto.request.FileRequestDto;
import ssafy.i13e206.files.dto.response.FileResponseDto;
import ssafy.i13e206.files.service.FileService;
import ssafy.i13e206.global.dto.ApiResponse;

import java.io.IOException;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/files")
public class FileController {

    private final FileService fileService;

    @PostMapping("/script")
    public ResponseEntity<ApiResponse<FileResponseDto>> uploadScriptFile(
            @AuthenticationPrincipal UserDetails userDetails,
            @ModelAttribute FileRequestDto req
    ) throws IOException {
        MultipartFile file = req.getFile();

        String contentType = file.getContentType();
        if (contentType == null || !contentType.equals("application/pdf")) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, "지원하지 않는 파일 형식입니다. PDF 파일만 업로드 가능합니다."));
        }

        FileResponseDto responseDto = fileService.uploadAndSaveFile(file, req, FileType.SCRIPT, userDetails);

        return ResponseEntity
                .ok(ApiResponse.success("스크립트 파일이 성공적으로 업로드되었습니다.", responseDto));
    }

    @PostMapping("/resume")
    public ResponseEntity<ApiResponse<FileResponseDto>> uploadResumeFile(
            @AuthenticationPrincipal UserDetails userDetails,
            @ModelAttribute FileRequestDto req
    ) throws IOException {
        MultipartFile file = req.getFile();

        String contentType = file.getContentType();
        if (contentType == null || !contentType.equals("application/pdf")) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, "지원하지 않는 파일 형식입니다. PDF 파일만 업로드 가능합니다."));
        }

        FileResponseDto responseDto = fileService.uploadAndSaveFile(file, req, FileType.RESUME, userDetails);

        return ResponseEntity
                .ok(ApiResponse.success("이력서 파일이 성공적으로 업로드되었습니다.", responseDto));
    }

    @PostMapping("/portfolio")
    public ResponseEntity<ApiResponse<FileResponseDto>> uploadPortfolioFile(
            @AuthenticationPrincipal UserDetails userDetails,
            @ModelAttribute FileRequestDto req
    ) throws IOException {
        MultipartFile file = req.getFile();

        String contentType = file.getContentType();
        if (contentType == null || !contentType.equals("application/pdf")) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, "지원하지 않는 파일 형식입니다. PDF 파일만 업로드 가능합니다."));
        }

        FileResponseDto responseDto = fileService.uploadAndSaveFile(file, req, FileType.PORTFOLIO, userDetails);

        return ResponseEntity
                .ok(ApiResponse.success("포트폴리오 파일이 성공적으로 업로드되었습니다.", responseDto));
    }
}