package com.project.security;

import com.project.model.User;
import com.project.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.servlet.HandlerExceptionResolver;

import java.io.IOException;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {

	private final UserRepository userRepository;
	private final AuthUtil authUtil;
	private final HandlerExceptionResolver handlerExceptionResolver;

	public JwtAuthFilter(
			UserRepository userRepository,
			AuthUtil authUtil,
			HandlerExceptionResolver handlerExceptionResolver) {
		this.userRepository = userRepository;
		this.authUtil = authUtil;
		this.handlerExceptionResolver = handlerExceptionResolver;
	}

	@Override
	protected void doFilterInternal(
			HttpServletRequest request,
			HttpServletResponse response,
			FilterChain filterChain) throws ServletException, IOException {
		try {
			String requestTokenHeader = request.getHeader("Authorization");
			if (requestTokenHeader == null || !requestTokenHeader.startsWith("Bearer ")) {
				filterChain.doFilter(request, response);
				return;
			}

			String token = requestTokenHeader.substring(7);
			String username = authUtil.getUsernameFromToken(token);

			if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
				User user = userRepository.findByUsername(username).orElseThrow();
				if (authUtil.isTokenValid(token, user)) {
					UsernamePasswordAuthenticationToken authenticationToken =
							new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
					SecurityContextHolder.getContext().setAuthentication(authenticationToken);
				}
			}

			filterChain.doFilter(request, response);
		} catch (Exception ex) {
			handlerExceptionResolver.resolveException(request, response, null, ex);
		}
	}
}
