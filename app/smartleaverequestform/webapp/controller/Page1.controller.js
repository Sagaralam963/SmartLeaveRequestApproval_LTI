sap.ui.define([
    "sap/ui/core/mvc/Controller"
], (Controller) => {
    "use strict";

    return Controller.extend("ns.smartleaverequestform.controller.Page1", {
        onInit() {
        },


        onAnalyze: async function () {
            const view = this.getView();
            const model = view.getModel();         // OData V4 default model
            const form = view.getModel("form").getData();

            // Basic validation
            if (!form.Employee || !form.StartDate || !form.EndDate || !form.Reason) {
                MessageBox.warning("Please fill Employee, Start Date, End Date and Reason.");
                return;
            }

            // // Unbound action: AnalyzeLeaveRequest(...)
            // const action = model.bindAction("/AnalyzeLeaveRequest(...)", null, { groupId: '$direct' });
            // action.setParameter("Employee", form.Employee);
            // action.setParameter("StartDate", form.StartDate);
            // action.setParameter("EndDate", form.EndDate);
            // action.setParameter("Reason", form.Reason);

            // try {
            //     const res = await action.execute();
            //     const data = res.getReturnValue(); // { suggestion, risk }
            //     view.getModel("insights").setData(data || {});
            //     MessageToast.show("AI analysis completed.");
            // } catch (e) {
            //     MessageBox.error("Analyze failed: " + (e.message || e));
            // }


            sap.ui.core.BusyIndicator.show(0);

            try {


                let href = window.location.href.split('sap')[0];
                let url = href + "sap/odata/v4/catalog/AnalyzeLeaveRequest";

                let payload = {
                    "Employee": form.Employee,
                    "StartDate": form.StartDate,
                    "EndDate": form.EndDate,
                    "Reason": form.Reason

                };

                const response = await fetch(url, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                });

                if (!response.ok) {
                    throw new Error("Network response was not ok");
                }

                const oData = await response.json();
                sap.ui.core.BusyIndicator.hide();
                const { risk, suggestion } = oData

                console.log(risk, suggestion);

                // let AnalyzeText = `Risk : ${Risk}\n\nSuggestion : ${suggestion}`;

                this.getView().getModel("insights").setData({
                    "suggestion": suggestion,
                    "risk": risk
                });




            } catch (err) {

                sap.ui.core.BusyIndicator.hide();
                MessageBox.information("Please try again.")
                console.error("Error: " + err.message);

                throw err; // rethrow to handle in onCallGPT
            }


        },

        onSubmit: async function () {
            const view = this.getView();
            const model = view.getModel();
            const form = view.getModel("form").getData();

            // Create LeaveRequest entity first
            const list = model.bindList("/LeaveRequest");
            const ctx = list.create({
                Employee: form.Employee,
                StartDate: form.StartDate,
                EndDate: form.EndDate,
                Reason: form.Reason,
                Status: "Pending"
            }, true); // bKeepExisting=false, return context

            try {
                const created = await ctx.created();   // wait for POST
                const ID = created.ID;

                // Unbound action: SubmitLeaveRequest(...) → triggers workflow
                const submit = model.bindAction("/SubmitLeaveRequest(...)", null, { groupId: '$direct' });
                submit.setParameter("ID", ID);
                const res = await submit.execute();
                const out = res.getReturnValue(); // e.g., { workflowId, status }

                const msg = this.byId("msg");
                msg.setText("Request submitted. Workflow: " + (out?.workflowId || "N/A"));
                msg.setVisible(true);
                MessageToast.show("Leave submitted for approval.");
            } catch (e) {
                sap.m.MessageBox.error("Submit failed: " + (e.message || e));
            }
        }

    });
});