import {requestParser} from "~/parser";
const ROOT = ''
const DEBUG = false
export const FetchAppointmentChoose = requestParser({
  url: `${ROOT}/api/wx/appointment/choose/{{deliveryRecordId}}/{{appointmentSceneId}}`,
  method: 'POST',
  debug: DEBUG,
  loading: true,
  useOrigin: true
})
export const FetchAppointmentRefuse = requestParser({
  url: `${ROOT}/api/wx/appointment/refuse/{{deliveryRecordId}}`,
  method: 'POST',
  debug: DEBUG,
  loading: true,
  useOrigin: true
})
