package ssafy.i13e206.auth.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ssafy.i13e206.auth.dto.LoginRequestDto;
import ssafy.i13e206.auth.dto.LoginResponseDto;
import ssafy.i13e206.auth.service.AuthService;
import ssafy.i13e206.global.dto.ApiResponse;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponseDto>> login(@RequestBody LoginRequestDto loginRequestDto) {
        LoginResponseDto loginResponse = authService.login(loginRequestDto);
        ApiResponse<LoginResponseDto> response = ApiResponse.success("로그인에 성공하였습니다", loginResponse);
        return ResponseEntity.ok(response);
    }

}
