"""Synthetic FleetOS vehicle simulator. Sends demo telemetry only."""
import argparse, math, os, random, time, uuid
from datetime import datetime, timezone
import requests

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--api",default=os.getenv("FLEETOS_API","http://localhost:8080"))
    parser.add_argument("--username",default=os.getenv("FLEETOS_USER","admin"))
    parser.add_argument("--password",default=os.getenv("FLEETOS_PASSWORD","fleetos-demo-change-me"))
    parser.add_argument("--vehicles",type=int,default=int(os.getenv("FLEETOS_VEHICLES","5")))
    parser.add_argument("--interval",type=float,default=float(os.getenv("FLEETOS_INTERVAL","3")))
    args=parser.parse_args()
    session=requests.Session()
    session.auth=(args.username,args.password)
    base_lat,base_lon=37.7749,-122.4194
    existing=session.get(args.api+"/api/v1/vehicles",timeout=10)
    existing.raise_for_status()
    existing_by_number={v["vehicleNumber"]:v["id"] for v in existing.json()}
    fleet=[]
    for i in range(args.vehicles):
        number=f"SIM-{i+1:03d}"
        if number in existing_by_number:
            fleet.append(existing_by_number[number])
            continue
        response=session.post(args.api+"/api/v1/vehicles",json={
            "vehicleNumber":number,"vin":f"DEMO-VIN-{i+1:06d}",
            "manufacturer":"FleetOS Simulator","model":"Electric Demo",
            "vehicleType":"ELECTRIC","batteryPercentage":random.randint(65,98)
        },timeout=10)
        if response.status_code in (200,201):
            fleet.append(response.json()["id"])
            print("Registered",number)
        else:
            print("Register failed:",response.status_code,response.text)
    tick=0
    print(f"Sending telemetry for {len(fleet)} vehicles to {args.api}")
    while True:
        tick+=1
        for index,vehicle_id in enumerate(fleet):
            angle=(tick*0.035+index*2*math.pi/max(1,len(fleet)))
            lat=base_lat+0.012*math.sin(angle)
            lon=base_lon+0.016*math.cos(angle)
            battery=max(8,92-(tick*0.035+index*2.2)%78)
            payload={"eventId":str(uuid.uuid4()),"vehicleId":vehicle_id,
              "observedAt":datetime.now(timezone.utc).isoformat(),
              "latitude":lat,"longitude":lon,"batteryPercentage":battery,
              "speedKph":round(random.uniform(0,42),1)}
            try:
                response=session.post(args.api+"/api/v1/telemetry",json=payload,timeout=5)
                if response.status_code not in (200,202): print("Telemetry rejected",response.status_code,response.text)
            except requests.RequestException as exc: print("API unavailable:",exc)
        print(f"Telemetry cycle {tick} sent")
        time.sleep(args.interval)

if __name__=="__main__": main()
