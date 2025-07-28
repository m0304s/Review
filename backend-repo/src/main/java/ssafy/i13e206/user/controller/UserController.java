package ssafy.i13e206.user.controller;


import jakarta.validation.Valid;
import lombok.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ssafy.i13e206.user.dto.request.EmailVerificationRequest;
import ssafy.i13e206.user.dto.request.SignupRequest;
import ssafy.i13e206.user.dto.request.VerifyRequest;
import ssafy.i13e206.user.service.UserService;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/user")
public class UserController {

    private final UserService userService;

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody @Valid SignupRequest signupRequest) {
        userService.signup(signupRequest);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @PostMapping("/signup/verify")
    public ResponseEntity<?> verifyEmail(@RequestBody VerifyRequest verifyRequest) throws Exception {
        userService.sendSimpleMessage(verifyRequest);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/signup/code")
    public ResponseEntity<?> codeEmail(@RequestBody EmailVerificationRequest emailVerificationRequest) throws Exception {
        boolean isVerified = userService.verifyCode(emailVerificationRequest.getCode()); // 인증 코드 확인
        return ResponseEntity.ok().build();
    }
}

