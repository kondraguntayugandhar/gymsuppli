package com.gymsuppli.controller;

import com.gymsuppli.dto.response.ApiResponse;
import com.gymsuppli.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboardStats() {
        Map<String, Object> stats = adminService.getAdminDashboardStats();
        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
