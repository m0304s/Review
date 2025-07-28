package ssafy.i13e206.user.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.UUID;

@Entity
@Table(name = "local")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Local {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "local_uuid", updatable = false)
    private UUID localUuid;

    @Column(name = "id", nullable = false, unique = true)
    private String loginId;

    @Column(name = "password", nullable = false)
    private String password;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_uuid", nullable = false)
    private User user;

    @Builder
    public Local(String loginId, String password, User user) {
        this.loginId = loginId;
        this.password = password;
        this.user = user;
    }
}
