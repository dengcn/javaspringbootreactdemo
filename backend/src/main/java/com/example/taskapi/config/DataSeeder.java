package com.example.taskapi.config;

import com.example.taskapi.model.Task;
import com.example.taskapi.repository.TaskRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Seeds a couple of tasks so the UI has data on first launch.
 * Remove this bean if you prefer to start empty.
 */
@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seed(TaskRepository repository) {
        return args -> {
            repository.save(new Task(null, "Welcome to Task API", "This is a seeded demo task.", false));
            repository.save(new Task(null, "Try editing or deleting me", "CRUD demo: add, edit, delete, toggle.", false));
        };
    }
}
