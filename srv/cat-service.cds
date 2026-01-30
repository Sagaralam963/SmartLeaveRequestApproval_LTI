using SmartLeaveRequestApproval as my from '../db/schema';

service CatalogService {
    entity Employee     as projection on my.employee;
    entity LeaveRequest as projection on my.LeaveRequest;


    action AnalyzeLeaveRequest(Employee: String,
                               StartDate: String,
                               EndDate: String,
                               Reason: String) returns {
        suggestion : String;
        risk       : String; // Low/Medium/High
    };

    // Unbound action: submit request → trigger SBPA workflow
    action SubmitLeaveRequest(ID: UUID)        returns {
        workflowId : String;
        status     : String; // e.g., 'started'
    };


}
