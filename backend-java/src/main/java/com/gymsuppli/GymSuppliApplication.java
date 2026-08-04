package com.gymsuppli;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class GymSuppliApplication {
    public static void main(String[] args) {
        SpringApplication.run(GymSuppliApplication.class, args);
        System.out.println("====================================================");
        System.out.println("🚀 GYMSUPPLI JAVA SPRING BOOT API RUNNING ON PORT 5000");
        System.out.println("====================================================");
    }
}
