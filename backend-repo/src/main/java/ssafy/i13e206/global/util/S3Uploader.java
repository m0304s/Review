package ssafy.i13e206.global.util;

import com.amazonaws.services.s3.AmazonS3;
import com.amazonaws.services.s3.model.ObjectMetadata;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import ssafy.i13e206.files.constant.FileType;
import ssafy.i13e206.global.config.s3.AwsS3Properties;
import ssafy.i13e206.user.entity.LocalLogin;
import ssafy.i13e206.user.entity.User;
import ssafy.i13e206.user.repository.LocalLoginRepository;
import ssafy.i13e206.user.repository.UserRepository;

import java.io.IOException;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.Objects;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class S3Uploader {

    private final AmazonS3 amazonS3;
    private final AwsS3Properties awsProps;
    private final LocalLoginRepository localLoginRepository;
    private final UserRepository userRepository;

    public URL uploadFile(MultipartFile file,
                                String enterpriseName,
                                String position,
                                FileType fileType,
                                UserDetails userDetails) throws IOException {

        String bucket = awsProps.getS3().getBucket();
        User user = userRepository.findByEmail(
                localLoginRepository.findById(userDetails.getUsername()).orElseThrow().getUser().getEmail());

        String originalFilename = file.getOriginalFilename();
        String fileExtension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }

        String cleanName = sanitize(enterpriseName) + "_" +
                sanitize(position) + "_" +
                sanitize(fileType.toString()) + "_" +
                user.getUserUuid() + "_" +
                UUID.randomUUID().toString().substring(0, 8) +
                fileExtension;

        ObjectMetadata meta = new ObjectMetadata();
        meta.setContentType(file.getContentType());
        meta.setContentLength(file.getSize());

        amazonS3.putObject(bucket, cleanName, file.getInputStream(), meta);

        return amazonS3.getUrl(bucket, cleanName);
    }


    private String sanitize(String input) {
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFC);
        return normalized
                .replaceAll("\\s+", "_")
                .replaceAll("[^\\p{L}\\p{N}_.-]", "");
    }
}
