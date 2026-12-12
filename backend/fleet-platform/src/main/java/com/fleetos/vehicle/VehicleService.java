package com.fleetos.vehicle;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
public class VehicleService {
 private final VehicleRepository repo;
 public VehicleService(VehicleRepository repo){this.repo=repo;}

 public List<Vehicle> all(){return repo.findAll();}

 public Vehicle get(UUID id){
  return repo.findById(id).orElseThrow(()->new IllegalArgumentException("Vehicle not found"));
 }

 @Transactional
 public Vehicle create(String number,String vin,String make,String model,String type,double battery){
  String normalizedNumber=number==null?"":number.trim().toUpperCase(Locale.ROOT);
  String normalizedVin=vin==null||vin.isBlank()?null:vin.trim().toUpperCase(Locale.ROOT);
  String normalizedMake=make==null||make.isBlank()?null:make.trim();
  String normalizedModel=model==null||model.isBlank()?null:model.trim();
  String normalizedType=type==null?"":type.trim().toUpperCase(Locale.ROOT);

  if(normalizedNumber.isBlank())throw new IllegalArgumentException("Vehicle number is required");
  if(normalizedType.isBlank())throw new IllegalArgumentException("Vehicle type is required");
  if(!Double.isFinite(battery)||battery<0||battery>100)throw new IllegalArgumentException("Battery percentage must be between 0 and 100");
  if(repo.findByVehicleNumber(normalizedNumber).isPresent())throw new IllegalStateException("Vehicle number already exists: "+normalizedNumber);
  if(normalizedVin!=null&&repo.findByVin(normalizedVin).isPresent())throw new IllegalStateException("VIN already exists");

  return repo.save(new Vehicle(normalizedNumber,normalizedVin,normalizedMake,normalizedModel,normalizedType,battery));
 }

 @Transactional
 public Vehicle transition(UUID id,VehicleStatus status){
  Vehicle v=get(id);v.transition(status);return v;
 }
}
