package ssafy.i13e206.user.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ssafy.i13e206.user.entity.Social;

import java.util.UUID;

public interface SocialRepository extends JpaRepository<Social, UUID> {
}