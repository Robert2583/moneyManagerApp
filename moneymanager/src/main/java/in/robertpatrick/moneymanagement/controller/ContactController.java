package in.robertpatrick.moneymanagement.controller;

import in.robertpatrick.moneymanagement.dto.ContactDTO;
import in.robertpatrick.moneymanagement.service.ContactService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/contact")
public class ContactController {

    private final ContactService contactService;

    @PostMapping
    public ResponseEntity<ContactDTO> saveContact(@RequestBody ContactDTO contactDTO) {
        ContactDTO savedContact = contactService.saveContact(contactDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedContact);
    }
}
