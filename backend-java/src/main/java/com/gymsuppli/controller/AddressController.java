package com.gymsuppli.controller;

import com.gymsuppli.dto.request.AddressRequest;
import com.gymsuppli.dto.response.ApiResponse;
import com.gymsuppli.model.Address;
import com.gymsuppli.service.AddressService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
@CrossOrigin(origins = "*")
public class AddressController {

    @Autowired
    private AddressService addressService;

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<Address>>> getUserAddresses(@PathVariable String userId) {
        List<Address> addresses = addressService.getUserAddresses(userId);
        return ResponseEntity.ok(ApiResponse.success(addresses));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Address>> addAddress(@RequestBody AddressRequest request) {
        Address address = addressService.addAddress(request);
        return ResponseEntity.ok(ApiResponse.success("Address added successfully", address));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(@PathVariable String id) {
        addressService.deleteAddress(id);
        return ResponseEntity.ok(ApiResponse.success("Address deleted", null));
    }
}
