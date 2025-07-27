package ssafy.i13e206.auth.service;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import ssafy.i13e206.auth.dto.LoginRequestDto;
import ssafy.i13e206.auth.dto.LoginResponseDto;
import ssafy.i13e206.security.jwt.JwtToken;
import ssafy.i13e206.security.jwt.JwtTokenProvider;
import ssafy.i13e206.security.jwt.RefreshToken;
import ssafy.i13e206.security.jwt.RefreshTokenRepository;
import ssafy.i13e206.user.entity.User;
import ssafy.i13e206.user.repository.LocalRepository;
import ssafy.i13e206.user.repository.UserRepository;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class AuthService {

    private final JwtTokenProvider jwtTokenProvider;
    private final RefreshTokenRepository refreshTokenRepository;
    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final LocalRepository localRepository;

    public LoginResponseDto login(LoginRequestDto loginDto) {
        // Authentication 객체 생성
        UsernamePasswordAuthenticationToken authenticationToken =
                new UsernamePasswordAuthenticationToken(loginDto.getId(), loginDto.getPassword());

        try {
            // AuthenticationManager로 인증
            Authentication authentication = authenticationManager.authenticate(authenticationToken);

            // 인증 성공 -> JWT 생성
            JwtToken jwtToken = jwtTokenProvider.generateToken(authentication);
            log.info("JWT 토큰 생성 완료 : {}", authentication.getName());

            // RefreshToken 저장 (기존 토큰 있으면 덮어씀)
            RefreshToken refreshToken = new RefreshToken(authentication.getName(), jwtToken.getRefreshToken());
            refreshTokenRepository.save(refreshToken);
            log.info("Refresh Token 저장 완료 : {})", authentication.getName());

            User user = userRepository.findByEmail(
                    localRepository.findByLoginId(loginDto.getId()).orElseThrow().getUser().getEmail()
            ).orElseThrow(() -> new UsernameNotFoundException("유저를 찾을 수 없습니다."));


            LoginResponseDto.UserInfo userInfo = LoginResponseDto.UserInfo.builder()
                    .id(loginDto.getId())
                    .username(user.getUsername())
                    .build();

            return new LoginResponseDto(
                    jwtToken.getAccessToken(),
                    jwtToken.getRefreshToken(),
                    jwtToken.getGrantType(),
                    userInfo,
                    "local"
            );

        } catch (Exception e) {
            log.error("로그인 실패 : id: {}, message: {}", loginDto.getId(), e.getMessage());
            throw e;
        }
    }

}
