package ssafy.i13e206.user.dto.request;


import lombok.Data;
import ssafy.i13e206.user.constant.loginType;

@Data
public class SignupRequest {
    private String id;
    private String password;
    private String email;
    private String username;
    private loginType loginType;
}
