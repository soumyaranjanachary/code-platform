package com.project.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.project.dto.TagDto;
import com.project.model.Tag;
import com.project.repository.TagRepository;

@Service
public class TagService {

	private final TagRepository tagRepository;

	public TagService(TagRepository tagRepository) {
		this.tagRepository = tagRepository;
	}

	public List<TagDto> getAllTags() {
		return tagRepository.findAll().stream()
				.map(this::toResponse)
				.toList();
	}

	public TagDto createTag(TagDto request) {
		Tag tag = tagRepository.findByName(request.getName())
				.orElseGet(() -> {
					Tag newTag = new Tag();
					newTag.setName(request.getName());
					return tagRepository.save(newTag);
				});

		return toResponse(tag);
	}

	public void deleteTag(Long id) {
		tagRepository.deleteById(id);
	}

	private TagDto toResponse(Tag tag) {
		TagDto response = new TagDto();
		response.setId(tag.getId());
		response.setName(tag.getName());
		return response;
	}
}
