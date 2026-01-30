sap.ui.define([
    "sap/ui/core/UIComponent",
    "ns/smartleaverequestform/model/models"
], (UIComponent, models) => {
    "use strict";

    return UIComponent.extend("ns.smartleaverequestform.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");

            // enable routing
            this.getRouter().initialize();



            const formModel = new sap.ui.model.json.JSONModel({
                Employee: "",
                StartDate: null,
                EndDate: null,
                Reason: ""
            });
            this.setModel(formModel, "form");
            this.setModel(new sap.ui.model.json.JSONModel({}), "insights");

        }
    });
});