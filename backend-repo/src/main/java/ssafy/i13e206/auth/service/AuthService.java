package ssafy.i13e206.auth.service;

import io.jsonwebtoken.Claims;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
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
import ssafy.i13e206.user.repository.LocalLoginRepository;
import ssafy.i13e206.user.repository.UserRepository;

import java.util.Date;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class AuthService {

    private final JwtTokenProvider jwtTokenProvider;
    private final RefreshTokenRepository refreshTokenRepository;
    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final LocalLoginRepository localRepository;
    private final RedisTemplate<String, String> redisTemplate;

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
                    localRepository.findById(loginDto.getId()).orElseThrow().getUser().getEmail());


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


    @Transactional
    public void logout(String accessToken) {

        if (!jwtTokenProvider.validateToken(accessToken)) {
            throw new IllegalArgumentException("유효하지 않은 토큰입니다.");
        }

        // 2. Access Token에서 사용자 정보(Subject) 가져오기
        Authentication authentication = jwtTokenProvider.getAuthentication(accessToken);
        String userId = authentication.getName(); // 토큰의 subject

        // 3. Redis에 저장된 Refresh Token 삭제
        refreshTokenRepository.deleteById(userId);

        // 4. Access Token을 블랙리스트에 추가 (남은 유효 시간만큼)
        Long expiration = jwtTokenProvider.getRemainingExpiration(accessToken);
        if (expiration > 0) {
            redisTemplate.opsForValue()
                    .set(accessToken, "logout", expiration, TimeUnit.MILLISECONDS);
        }
    }
}
