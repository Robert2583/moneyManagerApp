package in.robertpatrick.moneymanagement.service;

import in.robertpatrick.moneymanagement.dto.ContactDTO;
import in.robertpatrick.moneymanagement.entity.ContactEntity;
import in.robertpatrick.moneymanagement.entity.ProfileEntity;
import in.robertpatrick.moneymanagement.entity.UserRole;
import in.robertpatrick.moneymanagement.repository.ContactRepository;
import in.robertpatrick.moneymanagement.repository.ProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ContactService {

    private final ContactRepository contactRepository;
    private final ProfileRepository profileRepository;
    private final EmailService emailService;

    public ContactDTO saveContact(ContactDTO contactDTO) {
        ContactEntity contactEntity = toEntity(contactDTO);
        contactEntity = contactRepository.save(contactEntity);
        notifyAdmins(contactEntity);
        return toDTO(contactEntity);
    }

    private void notifyAdmins(ContactEntity contact) {
        String subject = "New contact form submission from " + contact.getName();
        String body = "A new message has been submitted via the Contact Us page.\n\n"
                + "Name: " + contact.getName() + "\n"
                + "Email: " + contact.getEmail() + "\n"
                + "Phone: " + (contact.getPhone() != null ? contact.getPhone() : "-") + "\n\n"
                + "Message:\n" + contact.getMessage();

        for (ProfileEntity admin : profileRepository.findByRole(UserRole.ADMIN)) {
            emailService.sendEmail(admin.getEmail(), subject, body);
        }
    }

    private ContactEntity toEntity(ContactDTO dto) {
        return ContactEntity.builder()
                .name(dto.getName())
                .email(dto.getEmail())
                .phone(dto.getPhone())
                .message(dto.getMessage())
                .build();
    }

    private ContactDTO toDTO(ContactEntity entity) {
        return ContactDTO.builder()
                .id(entity.getId())
                .name(entity.getName())
                .email(entity.getEmail())
                .phone(entity.getPhone())
                .message(entity.getMessage())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
