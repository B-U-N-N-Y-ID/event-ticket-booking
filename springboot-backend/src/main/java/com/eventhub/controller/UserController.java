package com.eventhub.controller;

import com.eventhub.dto.ApiResponse;
import com.eventhub.model.Registration;
import com.eventhub.model.User;
import com.eventhub.repository.EventRepository;
import com.eventhub.repository.RegistrationRepository;
import com.eventhub.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.PutMapping;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired private UserRepository userRepository;
    @Autowired private RegistrationRepository registrationRepository;
    @Autowired private EventRepository eventRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    // GET /api/users — admin: all students with stats
    @GetMapping
    public ResponseEntity<?> getStudents(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String year,
            @AuthenticationPrincipal User user) {

        if (user == null || !"admin".equals(user.getRole())) {
            return ResponseEntity.status(403).body(ApiResponse.error("Admins only"));
        }

        List<User> students = userRepository.findByRole("student");

        // Apply filters
        if (department != null) students = students.stream()
            .filter(s -> department.equals(s.getDepartment())).collect(Collectors.toList());
        if (year != null) students = students.stream()
            .filter(s -> year.equals(s.getYear())).collect(Collectors.toList());
        if (search != null) {
            String q = search.toLowerCase();
            students = students.stream().filter(s ->
                (s.getName() != null && s.getName().toLowerCase().contains(q)) ||
                (s.getEmail() != null && s.getEmail().toLowerCase().contains(q)) ||
                (s.getRollNumber() != null && s.getRollNumber().toLowerCase().contains(q))
            ).collect(Collectors.toList());
        }

        // Attach stats
        List<Map<String, Object>> result = students.stream().map(s -> {
            List<Registration> regs = registrationRepository.findByUserId(s.getId());
            long confirmed  = regs.stream().filter(r -> "confirmed".equals(r.getStatus())).count();
            long cancelled  = regs.stream().filter(r -> "cancelled".equals(r.getStatus())).count();
            double spent    = regs.stream().filter(r -> "confirmed".equals(r.getStatus()))
                                  .mapToDouble(Registration::getAmount).sum();
            return Map.<String, Object>of(
                "_id",        s.getId(),
                "name",       s.getName(),
                "email",      s.getEmail(),
                "phone",      s.getPhone() != null ? s.getPhone() : "",
                "rollNumber", s.getRollNumber() != null ? s.getRollNumber() : "",
                "department", s.getDepartment() != null ? s.getDepartment() : "",
                "year",       s.getYear() != null ? s.getYear() : "",
                "avatar",     s.getAvatar() != null ? s.getAvatar() : "",
                "createdAt",  s.getCreatedAt(),
                "stats",      Map.of("confirmed", confirmed, "cancelled", cancelled, "totalSpent", spent)
            );
        }).collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    // GET /api/users/me/registrations
    @GetMapping("/me/registrations")
    public ResponseEntity<?> myRegistrations(@AuthenticationPrincipal User user) {
        if (user == null) return ResponseEntity.status(401).body(ApiResponse.error("Not authorized"));
        List<Registration> regs = registrationRepository.findByUserId(user.getId());
        List<Map<String, Object>> enriched = regs.stream()
            .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
            .map(r -> {
                var ev = eventRepository.findById(r.getEventId()).orElse(null);
                return Map.<String, Object>of(
                    "_id",         r.getId(),
                    "eventId",     ev != null ? ev : r.getEventId(),
                    "ticketId",    r.getTicketId() != null ? r.getTicketId() : "",
                    "ticketCount", r.getTicketCount(),
                    "amount",      r.getAmount(),
                    "status",      r.getStatus(),
                    "createdAt",   r.getCreatedAt()
                );
            }).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok(enriched));
    }

    // GET /api/users/admin/stats
    @GetMapping("/admin/stats")
    public ResponseEntity<?> adminStats(@AuthenticationPrincipal User user) {
        if (user == null || !"admin".equals(user.getRole())) {
            return ResponseEntity.status(403).body(ApiResponse.error("Admins only"));
        }

        long totalEvents   = eventRepository.count();
        long totalStudents = userRepository.findByRole("student").size();
        long upcomingEvents= eventRepository.findByStatus("upcoming").size();

        List<Registration> allRegs = registrationRepository.findAll();
        long totalTickets  = allRegs.stream().filter(r -> "confirmed".equals(r.getStatus()))
                                    .mapToLong(Registration::getTicketCount).sum();
        long totalBookings = allRegs.stream().filter(r -> "confirmed".equals(r.getStatus())).count();
        long cancelled     = allRegs.stream().filter(r -> "cancelled".equals(r.getStatus())).count();
        double revenue     = allRegs.stream().filter(r -> "confirmed".equals(r.getStatus()))
                                    .mapToDouble(Registration::getAmount).sum();

        return ResponseEntity.ok(ApiResponse.ok(Map.of(
            "totalEvents",             totalEvents,
            "totalStudents",           totalStudents,
            "upcomingEvents",          upcomingEvents,
            "totalRegistrations",      totalTickets,
            "totalBookings",           totalBookings,
            "cancelledRegistrations",  cancelled,
            "totalRevenue",            revenue
        )));
    }

    // PUT /api/users/me — student updates own profile
    @PutMapping("/me")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> body,
                                            @AuthenticationPrincipal User user) {
        if (user == null) return ResponseEntity.status(401).body(ApiResponse.error("Not authorized"));

        User existing = userRepository.findById(user.getId()).orElse(null);
        if (existing == null) return ResponseEntity.status(404).body(ApiResponse.error("User not found"));

        // Update allowed fields only
        if (body.containsKey("name") && !body.get("name").isBlank()) {
            existing.setName(body.get("name").trim());
            existing.setAvatar(generateAvatar(body.get("name").trim()));
        }
        if (body.containsKey("phone") && !body.get("phone").isBlank())
            existing.setPhone(body.get("phone").trim());
        if (body.containsKey("department") && !body.get("department").isBlank())
            existing.setDepartment(body.get("department").trim());
        if (body.containsKey("year") && !body.get("year").isBlank())
            existing.setYear(body.get("year").trim());

        // Password change (optional)
        if (body.containsKey("newPassword") && !body.get("newPassword").isBlank()) {
            String currentPassword = body.get("currentPassword");
            if (currentPassword == null || currentPassword.isBlank()) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Current password is required to change password"));
            }
            if (!passwordEncoder.matches(currentPassword, existing.getPassword())) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Current password is incorrect"));
            }
            if (body.get("newPassword").length() < 6) {
                return ResponseEntity.badRequest().body(ApiResponse.error("New password must be at least 6 characters"));
            }
            existing.setPassword(passwordEncoder.encode(body.get("newPassword")));
        }

        User saved = userRepository.save(existing);
        return ResponseEntity.ok(ApiResponse.ok(saved));
    }

    private String generateAvatar(String name) {
        String[] parts = name.trim().split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (String p : parts) if (!p.isEmpty()) sb.append(Character.toUpperCase(p.charAt(0)));
        return sb.length() > 2 ? sb.substring(0, 2) : sb.toString();
    }
}
