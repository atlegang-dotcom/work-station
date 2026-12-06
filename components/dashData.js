let dash_data = {
  "client": [
    {"name": "Add", "desc": "Adds a client with status = 'MakeContact'", "path": "/forms/addclient"},
    {"name": "Update", "desc": "updates status from pipelines; Make contact/unreachable/callback/appointment made/bucket list/client processing to Unreachable, callback, notinterested, closed sale and adds a note on every update.", "path": "/forms/updateclient"}
  ],
  "pipeline": [
    {"name": "Clients", "desc": "Returns all clients in database", "path": "/clients"},
    {"name": "Make Contact", "desc": "Returns clients where status = 'MakeContact'", "path": "/clients/makecontact"},
    {"name": "Unreachable", "desc": "Returns clients where status = 'Unreachable'", "path": "/clients/unreachable"},
    {"name": "Callback", "desc": "Returns clients where status = 'Callback'", "path": "/clients/callback"},
    {"name": "AppointmentMade", "desc": "Returns clients where status = 'AppointmentMade'", "path": "/clients/appointment"},
    {"name": "NotInterested", "desc": "Returns clients where status = 'notinterested'", "path": "/clients/notinterested"}
    
  ],
  "park": [
    {"name": "Create Appointment", "desc": "Creates an appointment, moves a client from Make contact/unreachable/callback/bucket list/client processing to appointment made and adds a note for every appointment creation.", "path": "/forms/createappointment"}
  ]
};
//,    {"name": "Client", "desc": "Returns a single client from the database, by its unique clientId", "path": "/forms/getclient"}

module.exports = dash_data;