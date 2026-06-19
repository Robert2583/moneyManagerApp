package in.robertpatrick.moneymanagement.controller;

import in.robertpatrick.moneymanagement.dto.AdminUserDTO;
import in.robertpatrick.moneymanagement.dto.CreateUserDTO;
import in.robertpatrick.moneymanagement.dto.OtpVerifyDTO;
import in.robertpatrick.moneymanagement.dto.UpdateRoleDTO;
import in.robertpatrick.moneymanagement.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin/users")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping
    public ResponseEntity<List<AdminUserDTO>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @PostMapping
    public ResponseEntity<AdminUserDTO> createUser(@RequestBody CreateUserDTO dto) {
        try {
            AdminUserDTO created = adminService.createUser(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{userId}/role")
    public ResponseEntity<?> updateUserRole(@PathVariable Long userId,
                                            @RequestBody UpdateRoleDTO dto) {
        try {
            return ResponseEntity.ok(adminService.updateUserRole(userId, dto.getRole()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{userId}/status")
    public ResponseEntity<?> toggleUserStatus(@PathVariable Long userId) {
        try {
            return ResponseEntity.ok(adminService.toggleUserStatus(userId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<?> deleteUser(@PathVariable Long userId) {
        try {
            adminService.deleteUser(userId);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/{userId}/verify-otp")
    public ResponseEntity<?> verifyOtp(@PathVariable Long userId,
                                       @RequestBody OtpVerifyDTO dto) {
        try {
            return ResponseEntity.ok(adminService.verifyOtp(userId, dto.getOtp()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/{userId}/resend-otp")
    public ResponseEntity<?> resendOtp(@PathVariable Long userId) {
        try {
            return ResponseEntity.ok(adminService.resendOtp(userId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
