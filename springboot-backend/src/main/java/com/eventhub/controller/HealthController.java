package com.eventhub.controller;

import com.eventhub.config.DataSeeder;
import com.eventhub.model.User;
import com.eventhub.repository.EventRepository;
import com.eventhub.repository.RegistrationRepository;
import com.eventhub.repository.UserRepository;
import com.eventhub.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    @Autowired private DataSeeder dataSeeder;
    @Autowired private UserRepository userRepository;
    @Autowired private EventRepository eventRepository;
    @Autowired private RegistrationRepository registrationRepository;
    @Autowired private EmailService emailService;

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
            "status",    "OK",
            "message",   "EventHub Spring Boot API is running",
            "timestamp", LocalDateTime.now().toString()
        );
    }

    // POST /api/reseed — clears DB and re-seeds with new admin
    @PostMapping("/reseed")
    public Map<String, Object> reseed() {
        userRepository.deleteAll();
        eventRepository.deleteAll();
        registrationRepository.deleteAll();
        dataSeeder.seed();
        return Map.of("success", true, "message", "Database re-seeded successfully");
    }

    // POST /api/contact — student sends help message to admin
    @PostMapping("/contact")
    public Map<String, Object> contact(@RequestBody Map<String, String> body,
                                        @AuthenticationPrincipal User user) {
        String subject     = body.getOrDefault("subject", "General Query");
        String message     = body.getOrDefault("message", "");
        String senderName  = user != null ? user.getName()  : body.getOrDefault("name", "Unknown");
        String senderEmail = user != null ? user.getEmail() : body.getOrDefault("email", "");
        String rollNumber  = user != null && user.getRollNumber() != null ? user.getRollNumber() : "";
        String department  = user != null && user.getDepartment() != null ? user.getDepartment() : "";

        emailService.sendContactEmail(senderName, senderEmail, rollNumber, department, subject, message);

        return Map.of("success", true, "message", "Message sent successfully");
    }
}
