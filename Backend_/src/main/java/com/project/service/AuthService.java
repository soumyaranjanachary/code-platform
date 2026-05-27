package com.project.service;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.project.dto.LoginRequest;
import com.project.dto.AuthResponse;
import com.project.dto.RegisterRequest;
import com.project.model.User;
import com.project.model.UserRole;
import com.project.repository.UserRepository;
import com.project.security.AuthUtil;

@Service
public class AuthService {

	private final UserRepository userRepository;
	private final AuthenticationManager authenticationManager;
	private final PasswordEncoder passwordEncoder;
	private final AuthUtil authUtil;

	public AuthService(
			UserRepository userRepository,
			AuthenticationManager authenticationManager,
			PasswordEncoder passwordEncoder,
			AuthUtil authUtil) {
		this.userRepository = userRepository;
		this.authenticationManager = authenticationManager;
		this.passwordEncoder = passwordEncoder;
		this.authUtil = authUtil;
	}

	public AuthResponse login(LoginRequest request) {
		User user = userRepository.findByEmail(request.getEmail())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

		Authentication authentication = authenticationManager.authenticate(
				new UsernamePasswordAuthenticationToken(user.getUsername(), request.getPassword()));

		User authenticatedUser = (User) authentication.getPrincipal();
		String token = authUtil.generateAccessToken(authenticatedUser);

		return new AuthResponse(
				authenticatedUser.getId(),
				token,
				authenticatedUser.getRole() == UserRole.ADMIN,
				"Login successful");
	}

	public AuthResponse register(RegisterRequest request) {
		if (userRepository.findByEmail(request.getEmail()).isPresent()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
		}

		User user = new User();
		user.setUsername(request.getUsername());
		user.setEmail(request.getEmail());
		user.setPassword(passwordEncoder.encode(request.getPassword()));
		user.setRole(UserRole.USER);

		User savedUser = userRepository.save(user);
		String token = authUtil.generateAccessToken(savedUser);
		return new AuthResponse(savedUser.getId(), token, false, "User registered successfully");
	}
}
