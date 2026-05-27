package com.project.security;

import com.project.model.User;
import com.project.model.UserRole;
import com.project.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminUserInitializer implements CommandLineRunner {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;

	@Value("${app.admin.username:admin}")
	private String adminUsername;

	@Value("${app.admin.email:admin@test.com}")
	private String adminEmail;

	@Value("${app.admin.password:admin123}")
	private String adminPassword;

	public AdminUserInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	public void run(String... args) {
		User admin = userRepository.findByEmail(adminEmail).orElse(null);
		if (admin != null) {
			boolean needsUpdate = false;

			if (admin.getUsername() == null || admin.getUsername().isBlank()) {
				admin.setUsername(adminUsername);
				needsUpdate = true;
			}

			if (admin.getPassword() == null || admin.getPassword().isBlank()) {
				admin.setPassword(passwordEncoder.encode(adminPassword));
				needsUpdate = true;
			}

			if (admin.getRole() != UserRole.ADMIN) {
				admin.setRole(UserRole.ADMIN);
				needsUpdate = true;
			}

			if (needsUpdate) {
				userRepository.save(admin);
			}
			return;
		}

		admin = new User();
		admin.setUsername(adminUsername);
		admin.setEmail(adminEmail);
		admin.setPassword(passwordEncoder.encode(adminPassword));
		admin.setRole(UserRole.ADMIN);
		userRepository.save(admin);
	}
}
