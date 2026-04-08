package com.ecnc.website;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@EnableJpaAuditing(auditorAwareRef = "auditorProvider")
@SpringBootApplication
public class EcncWebsiteApplication {

    public static void main(String[] args) {
        SpringApplication.run(EcncWebsiteApplication.class, args);
    }
}
