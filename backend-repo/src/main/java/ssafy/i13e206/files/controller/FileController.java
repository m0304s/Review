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
import ssafy.i13e206.files.dto.response.*;
import ssafy.i13e206.files.service.FileService;
import ssafy.i13e206.global.dto.ApiResponse;

import java.io.IOException;
import java.util.List;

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

    @GetMapping("")
    public ResponseEntity<ApiResponse<List<FileListResponseDto>>> getFiles(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        List<FileListResponseDto> fileList = fileService.getFiles(userDetails);
        if (fileList.isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "등록된 파일이 없습니다."));
        }

        return ResponseEntity
                .ok(ApiResponse.success("파일 목록 조회가 완료되었습니다.", fileList));
    }

    @DeleteMapping("/{fileUuid}")
    public ResponseEntity<ApiResponse<Void>> deleteFile(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable String fileUuid
    ) {
        fileService.deleteFile(userDetails, fileUuid);
        return ResponseEntity.ok(ApiResponse.success("파일이 성공적으로 삭제되었습니다.", null));
    }

    @GetMapping("/resume/{resumeUuid}")
    public ResponseEntity<ApiResponse<ResumeUrlResponseDto>> getResumeUrl(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable String resumeUuid
    ) {
        ResumeUrlResponseDto responseDto = fileService.getResumeUrl(userDetails, resumeUuid);
        return ResponseEntity.ok(ApiResponse.success("미리보기 URL이 생성되었습니다.", responseDto));
    }

    @GetMapping("/portfolio/{portfolioUuid}")
    public ResponseEntity<ApiResponse<PortfolioUrlResponseDto>> getPortfolioUrl(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable String portfolioUuid
    ) {
        PortfolioUrlResponseDto responseDto = fileService.getPortfolioUrl(userDetails, portfolioUuid);
        return ResponseEntity.ok(ApiResponse.success("미리보기 URL이 생성되었습니다.", responseDto));
    }

    @GetMapping("/script/{scriptUuid}")
    public ResponseEntity<ApiResponse<ScriptUrlResponseDto>> getScriptUrl(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable String scriptUuid
    ) {
        ScriptUrlResponseDto responseDto = fileService.getScriptUrl(userDetails, scriptUuid);
        return ResponseEntity.ok(ApiResponse.success("미리보기 URL이 생성되었습니다.", responseDto));
    }
}