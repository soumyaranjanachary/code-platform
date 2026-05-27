package com.project.exception;

import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.server.ResponseStatusException;

import com.project.dto.ApiErrorResponse;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class GlobalExceptionHandler {

	@ExceptionHandler(ResponseStatusException.class)
	public ResponseEntity<ApiErrorResponse> handleResponseStatusException(
			ResponseStatusException exception,
			HttpServletRequest request) {
		HttpStatus status = HttpStatus.valueOf(exception.getStatusCode().value());
		return buildResponse(status, exception.getReason(), request);
	}

	@ExceptionHandler(AuthenticationException.class)
	public ResponseEntity<ApiErrorResponse> handleAuthenticationException(
			AuthenticationException exception,
			HttpServletRequest request) {
		return buildResponse(HttpStatus.UNAUTHORIZED, "Invalid credentials", request);
	}

	@ExceptionHandler({
			IllegalArgumentException.class,
			HttpMessageNotReadableException.class,
			MethodArgumentTypeMismatchException.class,
			MethodArgumentNotValidException.class
	})
	public ResponseEntity<ApiErrorResponse> handleBadRequestExceptions(
			Exception exception,
			HttpServletRequest request) {
		return buildResponse(HttpStatus.BAD_REQUEST, resolveMessage(exception), request);
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<ApiErrorResponse> handleGenericException(
			Exception exception,
			HttpServletRequest request) {
		return buildResponse(
				HttpStatus.INTERNAL_SERVER_ERROR,
				"An unexpected error occurred. Please try again later.",
				request);
	}

	private ResponseEntity<ApiErrorResponse> buildResponse(
			HttpStatus status,
			String message,
			HttpServletRequest request) {
		ApiErrorResponse response = new ApiErrorResponse(
				LocalDateTime.now(),
				status.value(),
				status.getReasonPhrase(),
				message,
				request.getRequestURI());

		return ResponseEntity.status(status).body(response);
	}

	private String resolveMessage(Exception exception) {
		if (exception instanceof MethodArgumentTypeMismatchException mismatchException) {
			return "Invalid value for parameter: " + mismatchException.getName();
		}

		if (exception instanceof HttpMessageNotReadableException) {
			return "Request body is invalid or malformed.";
		}

		if (exception instanceof MethodArgumentNotValidException methodArgumentNotValidException
				&& methodArgumentNotValidException.getBindingResult().hasFieldErrors()) {
			return methodArgumentNotValidException.getBindingResult().getFieldErrors().get(0).getDefaultMessage();
		}

		return exception.getMessage() != null ? exception.getMessage() : "Invalid request.";
	}
}
