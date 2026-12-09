package com.fleetos.dispatch;
import com.fleetos.vehicle.*;
import com.fleetos.mission.*;
import org.springframework.stereotype.Service;
import java.util.*;
@Service
public class DispatchService {
 private final VehicleRepository vehicles; private final MissionRepository missions; private final MissionService missionService;
 public DispatchService(VehicleRepository v,MissionRepository m,MissionService ms){vehicles=v;missions=m;missionService=ms;}
 public List<Map<String,Object>> candidates(double lat,double lon){
  return vehicles.findByStatus(VehicleStatus.AVAILABLE).stream().filter(v->v.getBatteryPercentage()>=25)
   .filter(v->v.getLastTelemetryAt()!=null && v.getLastTelemetryAt().isAfter(java.time.Instant.now().minusSeconds(300)))
   .map(v->{double d=distance(lat,lon,v.getLatitude(),v.getLongitude());
    return Map.<String,Object>of("vehicleId",v.getId(),"vehicleNumber",v.getVehicleNumber(),"batteryPercentage",v.getBatteryPercentage(),"distanceKm",Math.round(d*100.0)/100.0,"score",Math.round((d+Math.max(0,50-v.getBatteryPercentage())*0.08)*100.0)/100.0);})
   .sorted(Comparator.comparingDouble(x->(double)x.get("score"))).toList();
 }
 public Mission dispatch(UUID missionId){
  Mission m=missions.findById(missionId).orElseThrow(()->new IllegalArgumentException("Mission not found"));
  var options=candidates(m.getPickupLatitude(),m.getPickupLongitude());
  if(options.isEmpty())throw new IllegalStateException("No eligible vehicle is currently available");
  return missionService.assign(missionId,(UUID)options.get(0).get("vehicleId"));
 }
 private double distance(double lat1,double lon1,double lat2,double lon2){
  double p1=Math.toRadians(lat1),p2=Math.toRadians(lat2),dp=Math.toRadians(lat2-lat1),dl=Math.toRadians(lon2-lon1);
  double a=Math.sin(dp/2)*Math.sin(dp/2)+Math.cos(p1)*Math.cos(p2)*Math.sin(dl/2)*Math.sin(dl/2);
  return 6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
 }
}
