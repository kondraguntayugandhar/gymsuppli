package com.gymsuppli.service;

import com.gymsuppli.dto.request.AddressRequest;
import com.gymsuppli.exception.ResourceNotFoundException;
import com.gymsuppli.model.Address;
import com.gymsuppli.repository.AddressRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AddressService {

    @Autowired
    private AddressRepository addressRepository;

    public List<Address> getUserAddresses(String userId) {
        return addressRepository.findByUserId(userId);
    }

    public Address addAddress(AddressRequest request) {
        if (Boolean.TRUE.equals(request.getIsDefault())) {
            unsetExistingDefaults(request.getUserId());
        }

        Address address = Address.builder()
                .id("addr-" + System.currentTimeMillis())
                .userId(request.getUserId())
                .name(request.getName())
                .phone(request.getPhone())
                .street(request.getStreet())
                .city(request.getCity())
                .state(request.getState())
                .postalCode(request.getPostalCode())
                .country(request.getCountry() != null ? request.getCountry() : "India")
                .isDefault(request.getIsDefault() != null ? request.getIsDefault() : false)
                .build();

        return addressRepository.save(address);
    }

    public void deleteAddress(String id) {
        addressRepository.deleteById(id);
    }

    private void unsetExistingDefaults(String userId) {
        List<Address> addresses = addressRepository.findByUserId(userId);
        addresses.forEach(a -> {
            a.setIsDefault(false);
            addressRepository.save(a);
        });
    }
}
