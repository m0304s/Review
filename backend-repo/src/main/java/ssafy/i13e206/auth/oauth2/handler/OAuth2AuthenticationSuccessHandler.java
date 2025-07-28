package ssafy.i13e206.auth.oauth2.handler;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;
import ssafy.i13e206.auth.dto.LoginResponseDto;
import ssafy.i13e206.auth.oauth2.CustomUserDetails;
import ssafy.i13e206.global.dto.ApiResponse;
import ssafy.i13e206.security.jwt.JwtToken;
import ssafy.i13e206.security.jwt.JwtTokenProvider;
import ssafy.i13e206.security.jwt.RefreshToken;
import ssafy.i13e206.security.jwt.RefreshTokenRepository;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

@Slf4j
@Component
@RequiredArgsConstructor
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final JwtTokenProvider jwtTokenProvider;
    private final RefreshTokenRepository refreshTokenRepository;
    private final ObjectMapper objectMapper;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws IOException {

        CustomUserDetails oAuth2User = (CustomUserDetails) authentication.getPrincipal();
        JwtToken jwtToken = jwtTokenProvider.generateToken(authentication);
        log.info("JWT 토큰 생성 완료: {}", oAuth2User.getEmail());

        RefreshToken refreshToken = new RefreshToken(oAuth2User.getEmail(), jwtToken.getRefreshToken());
        refreshTokenRepository.save(refreshToken);
        log.info("Refresh Token 저장 완료: {}", oAuth2User.getEmail());

        OAuth2AuthenticationToken oauthToken = (OAuth2AuthenticationToken) authentication;
        String provider = oauthToken.getAuthorizedClientRegistrationId();

        LoginResponseDto.UserInfo userInfo = LoginResponseDto.UserInfo.builder()
                .id(oAuth2User.getEmail()) //oauth2에는 아이디를 이메일로 대체
                .username(oAuth2User.getUser().getUsername())
                .build();

        LoginResponseDto loginResponse = new LoginResponseDto(
                jwtToken.getAccessToken(),
                jwtToken.getRefreshToken(),
                jwtToken.getGrantType(),
                userInfo,
                provider
        );
        ApiResponse<LoginResponseDto> apiResponse = ApiResponse.success("로그인에 성공하였습니다", loginResponse);


        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write(objectMapper.writeValueAsString(apiResponse));
    }
}