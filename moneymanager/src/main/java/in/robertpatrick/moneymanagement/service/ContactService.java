package in.robertpatrick.moneymanagement.service;

import in.robertpatrick.moneymanagement.dto.ContactDTO;
import in.robertpatrick.moneymanagement.entity.ContactEntity;
import in.robertpatrick.moneymanagement.repository.ContactRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ContactService {

    private final ContactRepository contactRepository;

    public ContactDTO saveContact(ContactDTO contactDTO) {
        ContactEntity contactEntity = toEntity(contactDTO);
        contactEntity = contactRepository.save(contactEntity);
        return toDTO(contactEntity);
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
