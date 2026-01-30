namespace SmartLeaveRequestApproval;

using {cuid,managed} from '@sap/cds/common';


entity employee : cuid, managed{
 
      FirstName   : String;
      LastName    : String;
      Designation : String;
      Level       : String;
      Mobile      : String;

}


entity LeaveRequest : managed {
  key ID        : UUID;
      Employee  : String(50);
      StartDate : Date;
      EndDate   : Date;
      Reason    : String(255);
      Status    : String(20);
}
