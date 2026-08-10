package com.gymsuppli.security;

import com.gymsuppli.model.User;
import com.gymsuppli.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class CustomUserDetailsService {

    @Autowired
    private UserRepository userRepository;

    public Optional<User> loadUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }
}
