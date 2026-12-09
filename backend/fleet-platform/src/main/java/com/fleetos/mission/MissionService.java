package com.fleetos.mission;
import com.fleetos.vehicle.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
@Service
public class MissionService {
 private final MissionRepository missions; private final VehicleRepository vehicles;
 public MissionService(MissionRepository m,VehicleRepository v){missions=m;vehicles=v;}
 public List<Mission> all(){return missions.findAll();}
 @Transactional public Mission create(String number,String type,int priority,double plat,double plon,double dlat,double dlon){
  return missions.save(new Mission(number,type,priority,plat,plon,dlat,dlon));
 }
 @Transactional public Mission assign(UUID missionId,UUID vehicleId){
  Mission m=missions.findById(missionId).orElseThrow(()->new IllegalArgumentException("Mission not found"));
  Vehicle v=vehicles.findById(vehicleId).orElseThrow(()->new IllegalArgumentException("Vehicle not found"));
  if(v.getStatus()!=VehicleStatus.AVAILABLE)throw new IllegalStateException("Vehicle is not available");
  if(v.getBatteryPercentage()<25)throw new IllegalStateException("Vehicle battery below dispatch reserve");
  v.transition(VehicleStatus.RESERVED); v.transition(VehicleStatus.ASSIGNED); m.assign(vehicleId);
  return m;
 }
 @Transactional public Mission start(UUID id){Mission m=find(id);m.start();vehicles.findById(m.getAssignedVehicleId()).orElseThrow().transition(VehicleStatus.ON_MISSION);return m;}
 @Transactional public Mission complete(UUID id){Mission m=find(id);m.complete();vehicles.findById(m.getAssignedVehicleId()).orElseThrow().transition(VehicleStatus.AVAILABLE);return m;}
 private Mission find(UUID id){return missions.findById(id).orElseThrow(()->new IllegalArgumentException("Mission not found"));}
}
