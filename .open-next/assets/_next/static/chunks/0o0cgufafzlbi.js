(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,82072,e=>{"use strict";var t=e.i(43476),a=e.i(71645),s=e.i(18566),i=e.i(93407),o=e.i(20376),r=e.i(83494),n=e.i(5766),l=e.i(78534),d=e.i(96681),c=e.i(7657),p=e.i(62536),m=e.i(64462),x=e.i(49808),g=e.i(57135),h=e.i(27591),b=e.i(82514),u=e.i(34821),f=e.i(41179);let v=a.forwardRef(function({title:e,titleId:t,...s},i){return a.createElement("svg",Object.assign({xmlns:"http://www.w3.org/2000/svg",fill:"none",viewBox:"0 0 24 24",strokeWidth:1.5,stroke:"currentColor","aria-hidden":"true","data-slot":"icon",ref:i,"aria-labelledby":t},s),e?a.createElement("title",{id:t},e):null,a.createElement("path",{strokeLinecap:"round",strokeLinejoin:"round",d:"M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"}))});var w=e.i(60759),y=e.i(46932),k=e.i(43432),j=e.i(25979),N=e.i(59386),C=e.i(74457),$=e.i(61574),z=e.i(17574),S=e.i(3281),I=e.i(12156),T=e.i(20286),D=e.i(74323);let P=["Vitals","Medical History","Investigation","Diagnosis & Treatment"],H={0:p.IdentificationIcon,1:m.ClipboardDocumentCheckIcon,2:x.WrenchScrewdriverIcon,3:z.ShieldPlus},L={0:"pink",1:"orange",2:"blue",3:"green"},M=()=>{let{user:e}=(0,a.useContext)(r.AuthContext),{id:l}=(0,s.useParams)(),d=(0,s.useRouter)(),[m,x]=(0,a.useState)(0),[z,M]=(0,a.useState)({}),[R,A]=(0,a.useState)(null),[B,E]=(0,a.useState)(null),[F,O]=(0,a.useState)(!0),[_,U]=(0,a.useState)(!1),[W,G]=(0,a.useState)(null),[V,Y]=(0,a.useState)({}),[Z,K]=(0,a.useState)(!1),[q,Q]=(0,a.useState)([]),[J,X]=(0,a.useState)({name:"",dosage:"",usage:""}),ee={name:"MediCare Clinic",logo:"/assets/logo.png",address:"سەنتەری سۆز بەرامبەر فریاکەوتنی کۆن ",phone:"0750 219 0311",phone2:"0750 887 9232"};(0,a.useEffect)(()=>{(async()=>{try{let e=(await o.default.get(`/patients/${l}`)).data;E(e),e.appointment?(M(e.appointment),e.appointment.medications?Q(e.appointment.medications):e.appointment.Treatment&&Q([{name:"Treatment",dosage:"",usage:e.appointment.Treatment}])):Q([])}catch(e){console.error("Error fetching patient:",e),n.default.error("Failed to load patient data")}finally{O(!1)}})()},[l]);let et=async()=>{U(!0),K(!1);let e={0:"vital",1:"medicalHistory",2:"investigation",3:"diagnosisTreatment"}[m]||"vital",t={...z};t.investigation?.images&&(t.investigation.images=t.investigation.images.filter(e=>"string"==typeof e)),t.diagnosisTreatment={...t.diagnosisTreatment||{},diagnosis:t.Diagnosis||"",medications:q};let a={...t,currentStage:e};try{let e;return W?e=await o.default.put(`/appointments/${W}`,a):(e=await o.default.post(`/appointments/${l}`,a),G(e.data._id)),e.data}catch(e){console.error("Save failed:",e),n.default.error("Failed to save data")}finally{U(!1)}},ea=async()=>{if("nurse"===e.role&&m>=1)return void n.default.error("You don't have permission to proceed beyond the Vitals step.");K(!1),U(!0);try{let t=await et();if(2===m){let e=(z?.investigation?.images||[]).filter(e=>e instanceof File),a=t?._id||W;if(e.length>0&&a)for(let t of e){let e=new FormData;e.append("photo",t),await o.default.post(`/appointments/${a}/upload-photo`,e,{headers:{"Content-Type":"multipart/form-data"}})}}"nurse"===e.role?d.push(`/patients/${l}`):m<P.length-1?x(m+1):d.push(`/patients/${l}`)}catch(e){console.error("Error saving data:",e),n.default.error("Failed to save data")}finally{U(!1)}},es=(e=>{switch(e){case"pink":return{ring:"focus:ring-pink-500",border:"focus:border-pink-500",bg:"bg-pink-500",text:"text-pink-600",bar:"bg-pink-500",hover:"hover:bg-pink-600",button:"bg-pink-600 hover:bg-pink-700"};case"orange":return{ring:"focus:ring-orange-500",border:"focus:border-orange-500",bg:"bg-orange-500",text:"text-orange-600",bar:"bg-orange-500",hover:"hover:bg-orange-600",button:"bg-orange-600 hover:bg-orange-700"};case"blue":return{ring:"focus:ring-blue-500",border:"focus:border-blue-500",bg:"bg-blue-500",text:"text-blue-600",bar:"bg-blue-500",hover:"hover:bg-blue-600",button:"bg-blue-600 hover:bg-blue-700"};case"green":return{ring:"focus:ring-green-500",border:"focus:border-green-500",bg:"bg-green-500",text:"text-green-600",bar:"bg-green-500",hover:"hover:bg-green-600",button:"bg-green-600 hover:bg-green-700"};default:return{ring:"",border:"",bg:"bg-gray-300",text:"text-gray-500",bar:"",hover:"",button:""}}})(L[m]),ei=e=>{M(t=>({...t,investigation:e}))},eo=e=>{let{name:t,value:a}=e.target;X(e=>({...e,[t]:a}))},er=()=>{J.name.trim()&&(Q(e=>[...e,J]),X({name:"",dosage:"",usage:""}))};function en(e){let t=new Date(e),a=new Date,s=a.getFullYear()-t.getFullYear();return!(a.getMonth()>t.getMonth()||a.getMonth()===t.getMonth()&&a.getDate()>=t.getDate())&&s--,s}let el=e=>{let t=document.createElement("iframe");t.style.position="fixed",t.style.right="0",t.style.bottom="0",t.style.width="0",t.style.height="0",t.style.border="0",document.body.appendChild(t);let a=t.contentWindow.document;a.open(),a.write(e),a.close(),t.onload=()=>{setTimeout(()=>{t.contentWindow.focus(),t.contentWindow.print(),setTimeout(()=>{document.body.removeChild(t)},1e3)},500)}},ed={Weight:(0,t.jsx)(N.Ruler,{className:`w-5 h-5 inline-block mr-1 ${es.text}`}),Height:(0,t.jsx)(h.UserIcon,{className:`w-5 h-5 inline-block mr-1 ${es.text}`}),Temperature:(0,t.jsx)(j.ThermometerSun,{className:`w-5 h-5 inline-block mr-1 ${es.text}`}),"Heart rate":(0,t.jsx)(b.HeartIcon,{className:`w-5 h-5 inline-block mr-1 ${es.text}`}),"Oxygen rate":(0,t.jsx)(u.CloudIcon,{className:`w-5 h-5 inline-block mr-1 ${es.text}`}),"Blood Pressure":(0,t.jsx)($.HeartPulse,{className:`w-5 h-5 inline-block mr-1 ${es.text}`}),"Cheif Complain":(0,t.jsx)(f.ClipboardDocumentListIcon,{className:`w-5 h-5 inline-block mr-1 ${es.text}`}),"History of Present Illness":(0,t.jsx)(f.ClipboardDocumentListIcon,{className:`w-5 h-5 inline-block mr-1 ${es.text}`}),"Physical Examination":(0,t.jsx)(f.ClipboardDocumentListIcon,{className:`w-5 h-5 inline-block mr-1 ${es.text}`}),PMH:(0,t.jsx)(f.ClipboardDocumentListIcon,{className:`w-5 h-5 inline-block mr-1 ${es.text}`}),PSH:(0,t.jsx)(f.ClipboardDocumentListIcon,{className:`w-5 h-5 inline-block mr-1 ${es.text}`}),"Family History":(0,t.jsx)(f.ClipboardDocumentListIcon,{className:`w-5 h-5 inline-block mr-1 ${es.text}`}),"Social History":(0,t.jsx)(f.ClipboardDocumentListIcon,{className:`w-5 h-5 inline-block mr-1 ${es.text}`}),DH:(0,t.jsx)(f.ClipboardDocumentListIcon,{className:`w-5 h-5 inline-block mr-1 ${es.text}`}),Diagnosis:(0,t.jsx)(T.Stethoscope,{className:`w-5 h-5 inline-block mr-1 ${es.text}`}),Photos:(0,t.jsx)(p.IdentificationIcon,{className:`w-5 h-5 inline-block mr-1 ${es.text}`})},ec=(e,t)=>{M(a=>({...a,[e]:t})),V[e]&&Y(t=>{let a={...t};return delete a[e],a})},ep=e=>{let t=e.target.files[0];A(t),M(e=>({...e,Photos:t?t.name:""}))};return(L[m],F)?(0,t.jsx)("div",{className:"p-6 max-w-5xl mx-auto flex justify-center items-center h-64",children:(0,t.jsxs)("div",{className:"text-center",children:[(0,t.jsx)("div",{className:"animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"}),(0,t.jsx)("p",{className:"mt-4 text-gray-600",children:"Loading patient data..."})]})}):B?(0,t.jsxs)("div",{className:"p-6 max-w-5xl mx-auto",children:[(0,t.jsxs)("button",{onClick:()=>d.push(`/patients/${l}`),className:"flex items-center mb-6 text-gray-600 hover:text-gray-900 transition",children:[(0,t.jsx)(g.ArrowLeftIcon,{className:"w-5 h-5 mr-2"}),"Back"]}),(0,t.jsxs)("div",{className:"flex sm:flex-row sm:items-center space-x-8 mb-10",children:[(0,t.jsx)("img",{src:`https://ui-avatars.com/api/?name=${B.name?B.name:"uf"}&background=3b82f6&color=fff`,alt:B.name,className:"w-24 h-24 rounded-full shadow-md mb-4 sm:mb-0"}),(0,t.jsxs)("div",{className:"flex-1 space-y-2",children:[(0,t.jsx)("h1",{className:"text-2xl font-semibold text-gray-900",children:B.name}),(0,t.jsxs)("p",{className:"flex items-center text-gray-600 space-x-2",children:[(0,t.jsx)(k.Phone,{size:16}),(0,t.jsx)("span",{children:B.phone})]}),(0,t.jsxs)("p",{className:"flex items-center text-gray-600 space-x-2",children:[(0,t.jsx)(C.Cake,{size:16}),(0,t.jsxs)("span",{children:[B.age," years old"]})]})]})]}),(0,t.jsx)("div",{className:"mb-10",children:(0,t.jsx)("div",{className:"flex items-center justify-between text-center relative",children:P.map((s,i)=>{let o=H[i],r=i<m,n=i===m,l="nurse"===e.role&&i>0,d=L[i],p=r||n?`bg-${d}-500`:"bg-gray-300",x=r||n?`text-${d}-600`:"text-gray-500";return(0,t.jsxs)(a.default.Fragment,{children:[(0,t.jsxs)("div",{className:"flex flex-col items-center z-10 w-24",children:[(0,t.jsx)("div",{className:`w-10 h-10 flex items-center justify-center rounded-full ${p}`,children:l?(0,t.jsx)(c.LockClosedIcon,{className:"w-5 h-5 text-white"}):(0,t.jsx)(o,{className:"w-5 h-5 text-white"})}),(0,t.jsx)("span",{className:`mt-1 text-xs font-medium ${x}`,children:s})]}),i<P.length-1&&(0,t.jsx)("div",{className:"flex-1 mx-2 h-1 rounded-full bg-gray-300 relative overflow-hidden",children:(0,t.jsx)("div",{className:`absolute top-0 left-0 h-full transition-all duration-500 ease-in-out rounded-full ${i<m?`bg-${d}-500 w-full`:"bg-transparent w-0"}`})})]},i)})})}),(0,t.jsx)(y.motion.div,{initial:{opacity:0,y:10},animate:{opacity:1,y:0},transition:{duration:.3},className:"bg-white rounded-xl p-6 border-gray-200",children:(()=>{let e=`mt-1 block w-full rounded-md border border-gray-300 focus:outline-none ${es.border} ${es.ring} px-3 py-2 transition-all duration-300`,a=[];switch(m){case 0:a=[{name:"Weight",label:"Weight (kg)"},{name:"Height",label:"Height (cm)"},{name:"Temperature",label:"Temperature (°C)"},{name:"Heart rate",label:"Heart Rate (bpm)"},{name:"Oxygen rate",label:"Oxygen Rate (%)"},{name:"Blood Pressure",label:"Blood Pressure (mmHg)"}];break;case 1:a=[{name:"Cheif Complain",label:"Chief Complain",textarea:!0},{name:"History of Present Illness",label:"History of Present Illness",textarea:!0},{name:"PMH",label:"Past Medical History (PMH)",textarea:!0},{name:"PSH",label:"Past Surgical History (PSH)",textarea:!0},{name:"DH",label:"Drug History (DH)",textarea:!0},{name:"Family History",label:"Family History",textarea:!0},{name:"Social History",label:"Social History",textarea:!0},{name:"Physical Examination",label:"Physical Examination",textarea:!0}];break;case 2:default:a=[];break;case 3:a=[{name:"Diagnosis",label:"Diagnosis",textarea:!0}]}return 2===m?(0,t.jsx)(i.default,{formData:z,setFormData:M,photoFile:R,setPhotoFile:A,handlePhotoChange:ep,fieldIcons:ed,onChange:ei}):(0,t.jsxs)("div",{children:[Z&&(0,t.jsx)("div",{className:"mb-4 p-3 bg-red-50 border border-red-200 rounded-md",children:(0,t.jsxs)("p",{className:"text-red-700 flex items-center",children:[(0,t.jsx)("svg",{className:"w-5 h-5 mr-2",fill:"none",stroke:"currentColor",viewBox:"0 0 24 24",xmlns:"http://www.w3.org/2000/svg",children:(0,t.jsx)("path",{strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"2",d:"M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"})}),"Please fill in all required fields"]})}),(0,t.jsxs)("div",{className:`grid ${1===m||3===m?"grid-cols-1":"grid-cols-1 md:grid-cols-2"} gap-4`,children:[a.map(a=>{let s=a.name,i=a.label,o=a.textarea;return"Photos"===s?(0,t.jsxs)("div",{children:[(0,t.jsxs)("label",{className:"block text-sm font-medium text-gray-700 select-none flex items-center",children:[ed[s]," ",i]}),(0,t.jsx)("input",{type:"file",accept:"image/*",onChange:ep,className:"mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"}),R&&(0,t.jsxs)("p",{className:"mt-1 text-sm text-gray-600",children:["Selected file: ",R.name]})]},s):(0,t.jsxs)("div",{className:1===m||3===m?"mb-4":"",children:[(0,t.jsxs)("label",{className:"block text-sm font-medium text-gray-700 select-none",children:[ed[s]," ",i,(0===m||1===m||3===m)&&(0,t.jsx)("span",{className:"text-red-500 ml-1",children:"*"})]}),o?(0,t.jsx)("textarea",{className:`${e} ${V[s]?"border-red-300":""} resize-y`,rows:4,value:z[s]||"",onChange:e=>ec(s,e.target.value)}):(0,t.jsx)("input",{className:`${e} ${V[s]?"border-red-300":""}`,type:s.toLowerCase().includes("date")?"date":"text",value:z[s]||"",onChange:e=>ec(s,e.target.value)}),V[s]&&(0,t.jsx)("p",{className:"mt-1 text-sm text-red-600",children:V[s]})]},s)}),3===m&&(0,t.jsxs)("div",{className:"col-span-full",children:[(0,t.jsxs)("label",{className:"block text-sm font-medium text-gray-700 select-none mb-4",children:[(0,t.jsx)(I.Pill,{className:"w-5 h-5 inline-block mr-1 text-green-600"}),"Medications",(0,t.jsx)("span",{className:"text-red-500 ml-1",children:"*"})]}),(0,t.jsx)("div",{className:"mb-6 border rounded-lg divide-y",children:q.length>0?q.map((e,a)=>(0,t.jsxs)("div",{className:"p-4 flex justify-between items-center hover:bg-gray-50",children:[(0,t.jsxs)("div",{children:[(0,t.jsx)("div",{className:"font-medium text-gray-900",children:e.name}),(0,t.jsxs)("div",{className:"text-sm text-gray-600",children:[(0,t.jsx)("span",{className:"font-medium",children:"Dosage:"})," ",e.dosage||"Not specified"]}),(0,t.jsxs)("div",{className:"text-sm text-gray-600 mt-1",children:[(0,t.jsx)("span",{className:"font-medium",children:"Usage:"})," ",e.usage]})]}),(0,t.jsx)("button",{type:"button",onClick:()=>{Q(e=>e.filter((e,t)=>t!==a))},className:"text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50",children:(0,t.jsx)(w.TrashIcon,{className:"w-5 h-5"})})]},a)):(0,t.jsx)("div",{className:"p-4 text-center text-gray-500 italic",children:"No medications added yet"})}),V.Medications&&(0,t.jsx)("p",{className:"mt-1 text-sm text-red-600",children:V.Medications}),(0,t.jsxs)("div",{className:"bg-gray-50 p-4 rounded-lg",children:[(0,t.jsx)("h3",{className:"text-sm font-medium text-gray-700 mb-3",children:"Add New Medication"}),(0,t.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-4",children:[(0,t.jsxs)("div",{children:[(0,t.jsx)("label",{className:"block text-xs font-medium text-gray-500 uppercase",children:"Medicine Name"}),(0,t.jsx)("input",{name:"name",value:J.name,onChange:eo,className:`${e} text-sm`,placeholder:"e.g., Amoxicillin"})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)("label",{className:"block text-xs font-medium text-gray-500 uppercase",children:"Dosage"}),(0,t.jsx)("input",{name:"dosage",value:J.dosage,onChange:eo,className:`${e} text-sm`,placeholder:"e.g., 500mg"})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)("label",{className:"block text-xs font-medium text-gray-500 uppercase",children:"Usage Instructions"}),(0,t.jsx)("input",{name:"usage",value:J.usage,onChange:eo,className:`${e} text-sm`,placeholder:"e.g., Twice daily after meals"})]})]}),(0,t.jsxs)("button",{type:"button",onClick:er,disabled:!J.name.trim(),className:`mt-4 flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${J.name.trim()?"bg-green-600 hover:bg-green-700":"bg-gray-400 cursor-not-allowed"}`,children:[(0,t.jsx)(D.PlusCircle,{className:"w-4 h-4 mr-2"}),"Add Medication"]})]})]})]})]})})()},m),(0,t.jsxs)("div",{className:"mt-10 flex justify-between items-center",children:[(0,t.jsxs)("button",{onClick:()=>x(e=>Math.max(0,e-1)),disabled:0===m||_,className:`flex items-center gap-2 px-6 py-2 rounded-xl font-medium transition text-sm ${0===m||_?"bg-gray-200 text-gray-400 cursor-not-allowed":"bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"}`,children:[(0,t.jsx)(g.ArrowLeftIcon,{className:"w-4 h-4"}),"Back"]}),(0,t.jsxs)("div",{className:"flex gap-3 items-center",children:[(2===m||3===m)&&(0,t.jsxs)("button",{onClick:()=>{var e,t;if(B){if(2===m){let t,a;el((e=z.investigation||{labTests:[],notes:""},t=(e.labTests||[]).map((e,t)=>`
      <tr><td>${t+1}</td><td>${e}</td></tr>
    `).join("")||"<tr><td>0</td><td>No lab tests requested</td></tr>",a=new Date().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"}),`
      <html lang="en">
        <head>
          <title>Lab Invoice</title>
          <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic&family=Roboto&display=swap" rel="stylesheet">
          <style>
            body {
              font-family: 'Roboto', sans-serif;
              padding: 20px;
              margin: 0;
              color: #1f2937;
              background: white;
              width: 148mm;
              min-height: 210mm;
              box-sizing: border-box;
              position: relative;
            }
  
            @font-face {
              font-family: 'Rabar_021';
              src: url('./fonts/Rabar_021.woff') format('woff');
              font-weight: normal;
              font-style: normal;
            }
  
            .kurdish-text {
              font-family: 'Rabar_021';
            }
  
            .header {
              text-align: center;
              margin-bottom: 0px;
              border-bottom: 1px solid #ccc;
            }
  
            .header h1 {
              font-size: 16px;
              margin-bottom: 4px;
              color: #1e3a8a;
              line-height: 1.4;
              
            }
  
            .title {
              font-size: 18px;
              font-weight: bold;
              color: #1e3a8a;
              margin: 0;
            }
  
            .subtitle {
              font-size: 13px;
              color: #4b5563;
              margin: 0;
              margin-top: 4px;
            }
  
            .section-title {
              font-size: 14px;
              font-weight: bold;
              margin-bottom: 8px;
              margin-top: 20px;
              color: #1f2937;
              border-bottom: 1px solid #ccc;
              padding-bottom: 2px;
            }
  
            .patient-info {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 10px;
              background: #f9fafb;
              padding: 10px;
              border: 1px solid #e5e7eb;
              border-radius: 4px;
              font-size: 12px;
              page-break-inside: avoid;
            }
  
            .lab-tests table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
              font-size: 16px;
              box-shadow: 0 1px 3px rgba(0,0,0,0.05);
            }
  
            .lab-tests th {
              background-color: #1e3a8a;
              color: white;
              font-weight: 600;
              text-align: left;
              padding: 6px 10px;
              border: 1px solid #1a3377;
            }
  
            .lab-tests td {
              padding: 6px 10px;
              border: 1px solid #e5e7eb;
            }
  
            .lab-tests tr:nth-child(even) {
              background-color: #f8fafc;
            }
  
            .lab-tests tr:hover {
              background-color: #f1f5f9;
            }
  
            .lab-tests tr {
              page-break-inside: avoid;
            }
  
            .notes {
              font-size: 12px;
              margin-top: 8px;
              white-space: pre-wrap;
              padding: 10px;
              background: #f9fafb;
              border: 1px solid #e5e7eb;
              border-radius: 4px;
            }
  
            .footer-date {
              z-index: 100;
              position: absolute;
              bottom: 50px;
              right: 20px;
              color: #1f2937;
              font-size: 10px;
              text-align: right;
              background: white;
            }

            .address{
              font-size: 10px;
              color: #4b5563;
              text-align: center;
              position: absolute;
              top: 150px;
              right:40px;
              padding: 0 10px;
              box-sizing: border-box;
              z-index: 1000;
              }
              .addressIcon{
              position: absolute;
              width: 20px;
              height: 20px;
              bottom: -88px;
              right: 160px;
              z-index:100;
              }
  
.footer-contact {
  display: flex;
  justify-content: space-between; /* space between items */
  align-items: center;            /* vertical centering */
  border-top: 1px solid rgb(0, 0, 0);
  position: fixed;
  bottom: -96px;                      /* stick to bottom of page */
  padding: 10px;
  font-size: 10px;
  width: 100%;
  background: white;
  z-index: 10;
  color: #1f2937;
}

            .powered-by {
              position: fixed;
              top: 80%;
              left: 0;
              transform: translateY(-50%) rotate(-90deg);
              transform-origin: left top;
              color: rgb(0, 0, 0);
              font-size: 7px;
              text-align: center;
              z-index: 20000;
              padding: 2px 6px;
              background: transparent;
            }
  
            .top-left-logo {
              position: absolute;
              top: 0px;
              left: 20px;
              width: 110px;
              height: auto;
              z-index: 10;
            }
  
            .watermark {
              position: fixed;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%) rotate(-30deg);
              opacity: 0.05;
              width: 80%;
              height: auto;
              z-index: 0;
              pointer-events: none;
            }
  
            @media print {
              body {
                width: 148mm;
                height: 210mm;
                overflow: hidden;
              }
  
              .lab-tests tr,
              .patient-info {
                page-break-inside: avoid;
              }
  
              .footer-date,
              .footer-contact {
                position: absolute !important;
              }
            }
          </style>
        </head>
        <body>
          <img src="${ee.logo}" class="watermark" alt="Watermark">
  
          <div class="print-container">
            <img src="${ee.logo}" class="top-left-logo" alt="Clinic Logo">
  
            <div class="header">
              <h3 class="kurdish-text subtitle" style="font-size:24px">دکتۆر</h3>
              <h1 class="kurdish-text title" style="font-size:32px">ریڤان نا‌صڕ باڵەکی</h1>
              <h3 class="kurdish-text subtitle">
                دکۆرا (بۆرد) لە نەخۆشیەکانی هەناو و سینگ و دڵ و شەکرە و کوێرە ڕژێنەکان و بەرزی پەستانی خوێن<br>
                M.B.Ch.B (HMU), F.K.H.C.M.S (Internist)<br>
              </h3>
            </div>

            <div class="address">
              <p class="kurdish-text">${a}</p>
            </div>
            <svg class="addressIcon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M12 21C15.5 17.4 19 14.1764 19 10.2C19 6.22355 15.866 3 12 3C8.13401 3 5 6.22355 5 10.2C5 14.1764 8.5 17.4 12 21Z" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M12 12C13.1046 12 14 11.1046 14 10C14 8.89543 13.1046 8 12 8C10.8954 8 10 8.89543 10 10C10 11.1046 10.8954 12 12 12Z" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>

            <div class="section-title">PATIENT INFORMATION</div>
            <div class="patient-info">
              <div>
                <p><strong>Name:</strong> ${B.name}</p>
                <p><strong>Age:</strong> ${en(B.birthDate)} years</p>
                <p><strong>Gender:</strong> ${B.gender||"Not specified"}</p>
              </div>
              <div>
                <p><strong>Phone:</strong> ${B.phone}</p>
                <p><strong>Blood Type:</strong> ${B.bloodType||"Unknown"}</p>
              </div>
            </div>
  
            <div class="section-title">LAB TESTS REQUESTED</div>
            <div class="lab-tests">
              <table>
                <thead>
                  <tr>
                    <th style="width:2px;">#</th>
                    <th>Test Name</th>
                  </tr>
                </thead>
                <tbody>
                  ${t}
                </tbody>
              </table>
            </div>
  
            ${e.notes?`
                <div class="section-title">ADDITIONAL LAB TESTS REQUESTED BY THE DOCTOR</div>
                <div class="lab-tests">
                  <table>
                    <thead>
                      <tr>
                        <th style="width:2px;">#</th>
                        <th >Test Name</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${e.notes.split(/[\n,]+/).filter(e=>e.trim()).map((e,t)=>`
                            <tr>
                              <td>${t+1}</td>
                              <td>${e.trim()}</td>
                            </tr>
                          `).join("")}
                    </tbody>
                  </table>
                </div>
              `:""}
            
  
          <div class="footer-contact">
            <span class="kurdish-text">phone: ${ee.phone}</span>
            <span class="kurdish-text">${ee.address}</span>
            <span class="kurdish-text">phone: ${ee.phone2}</span>
          </div>
  
          <div class="powered-by">
            <p>Powered by ZAGROS SOLUTIONS</p>
          </div>
        </body>
      </html>
    `))}else if(3===m){let e,a;el((t=z.Diagnosis||"",e=q.map((e,t)=>`
      <tr>
        <td>${t+1}</td>
        <td>${e.name}</td>
        <td>${e.dosage}</td>
        <td>${e.usage}</td>
      </tr>
    `).join(""),a=new Date().toLocaleDateString(),`
      <html lang="en">
        <head>
          <title>Lab Invoice</title>
          <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic&family=Roboto&display=swap" rel="stylesheet">
          <style>
            body {
              font-family: 'Roboto', sans-serif;
              padding: 20px;
              margin: 0;
              color: #1f2937;
              background: white;
              width: 148mm;
              min-height: 210mm;
              box-sizing: border-box;
              position: relative;
            }
  
            @font-face {
              font-family: 'Rabar_021';
              src: url('./fonts/Rabar_021.woff') format('woff');
              font-weight: normal;
              font-style: normal;
            }
  
            .kurdish-text {
              font-family: 'Rabar_021';
            }
  
            .header {
              text-align: center;
              margin-bottom: 0px;
              border-bottom: 1px solid #ccc;
            }
  
            .header h1 {
              font-size: 16px;
              margin-bottom: 4px;
              color: #1e3a8a;
              line-height: 1.4;
              
            }
  
            .title {
              font-size: 18px;
              font-weight: bold;
              color: #1e3a8a;
              margin: 0;
            }
  
            .subtitle {
              font-size: 13px;
              color: #4b5563;
              margin: 0;
              margin-top: 4px;
            }
  
            .section-title {
              font-size: 14px;
              font-weight: bold;
              margin-bottom: 8px;
              margin-top: 5px;
              color: #1f2937;
              border-bottom: 1px solid #ccc;
              padding-bottom: 2px;
            }
  
            .patient-info {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 10px;
              background: #f9fafb;
              padding: 10px;
              border: 1px solid #e5e7eb;
              border-radius: 4px;
              font-size: 12px;
              page-break-inside: avoid;
            }
  
            .lab-tests table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
              font-size: 16px;
              box-shadow: 0 1px 3px rgba(0,0,0,0.05);
            }
  
            .lab-tests th {
              background-color: #1e3a8a;
              color: white;
              font-weight: 600;
              text-align: left;
              padding: 6px 10px;
              border: 1px solid #1a3377;
            }
  
            .lab-tests td {
              padding: 6px 10px;
              border: 1px solid #e5e7eb;
            }
  
            .lab-tests tr:nth-child(even) {
              background-color: #f8fafc;
            }
  
            .lab-tests tr:hover {
              background-color: #f1f5f9;
            }
  
            .lab-tests tr {
              page-break-inside: avoid;
            }
  
            .notes {
              font-size: 12px;
              margin-top: 8px;
              white-space: pre-wrap;
              padding: 10px;
              background: #f9fafb;
              border: 1px solid #e5e7eb;
              border-radius: 4px;
            }
  
            .footer-date {
              z-index: 100;
              position: absolute;
              bottom: 50px;
              right: 20px;
              color: #1f2937;
              font-size: 10px;
              text-align: right;
              background: white;
            }

            .address{
              font-size: 10px;
              color: #4b5563;
              text-align: center;
              position: absolute;
              top: 150px;
              right:40px;
              padding: 0 10px;
              box-sizing: border-box;
              z-index: 1000;
              }
              .addressIcon{
              position: absolute;
              width: 20px;
              height: 20px;
              bottom: -88px;
              right: 160px;
              z-index:100;
              }
  
.footer-contact {
  display: flex;
  justify-content: space-between; /* space between items */
  align-items: center;            /* vertical centering */
  border-top: 1px solid rgb(0, 0, 0);
  position: fixed;
  bottom: -96px;                      /* stick to bottom of page */
  padding: 10px;
  font-size: 10px;
  width: 100%;
  background: white;
  z-index: 10;
  color: #1f2937;
}

            .powered-by {
              position: fixed;
              top: 90%;
              left: 0;
              transform: translateY(-50%) rotate(-90deg);
              transform-origin: left top;
              color: rgb(0, 0, 0);
              font-size: 7px;
              text-align: center;
              z-index: 20000;
              padding: 2px 6px;
              background: transparent;
            }
  
            .top-left-logo {
              position: absolute;
              top: 0px;
              left: 20px;
              width: 110px;
              height: auto;
              z-index: 10;
            }
  
            .watermark {
              position: fixed;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%) rotate(-30deg);
              opacity: 0.05;
              width: 80%;
              height: auto;
              z-index: 0;
              pointer-events: none;
            }
  
            @media print {
              body {
                width: 148mm;
                height: 210mm;
                overflow: hidden;
              }
  
              .lab-tests tr,
              .patient-info {
                page-break-inside: avoid;
              }
  
              .footer-date,
              .footer-contact {
                position: absolute !important;
              }
            }
          </style>
        </head>
        <body>
          <img src="${ee.logo}" class="watermark" alt="Watermark">
  
          <div class="print-container">
            <img src="${ee.logo}" class="top-left-logo" alt="Clinic Logo">
  
            <div class="header">
              <h3 class="kurdish-text subtitle" style="font-size:24px">دکتۆر</h3>
              <h1 class="kurdish-text title" style="font-size:32px">ریڤان نا‌صڕ باڵەکی</h1>
              <h3 class="kurdish-text subtitle">
                دکۆرا (بۆرد) لە نەخۆشیەکانی هەناو و سینگ و دڵ و شەکرە و کوێرە ڕژێنەکان و بەرزی پەستانی خوێن<br>
                M.B.Ch.B (HMU), F.K.H.C.M.S (Internist)<br>
              </h3>
            </div>

            <div class="address">
              <p class="kurdish-text">${a}</p>
            </div>
            <svg class="addressIcon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M12 21C15.5 17.4 19 14.1764 19 10.2C19 6.22355 15.866 3 12 3C8.13401 3 5 6.22355 5 10.2C5 14.1764 8.5 17.4 12 21Z" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M12 12C13.1046 12 14 11.1046 14 10C14 8.89543 13.1046 8 12 8C10.8954 8 10 8.89543 10 10C10 11.1046 10.8954 12 12 12Z" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>

            <div class="section-title">PATIENT INFORMATION</div>
            <div class="patient-info">
              <div>
                <p><strong>Name:</strong> ${B.name}</p>
                <p><strong>Gender:</strong> ${B.gender||"Not specified"}</p>
              </div>
              <div>
                <p><strong>Phone:</strong> ${B.phone}</p>
                <p><strong>Age:</strong> ${en(B.birthDate)} years</p>
              </div>
            </div>
            <div class="section-title">
            Diagnosis
            </div>
            <div class="patient-info">
            ${t}
            </div>
  
            <div class="section-title"><img style="width:50px" src="/assets/rx_logo.jpg"/></div>
            <div class="lab-tests">
              <table>
                <thead>
                  <tr>
                    <th style="width:2px;">#</th>
                    <th>Medicine</th>
                    <th>Dosage</th>
                    <th style="">Usage</th>
                  </tr>
                </thead>
                <tbody>
                  ${e}
                </tbody>
              </table>
            </div>
            
  
          <div class="footer-contact">
            <span class="kurdish-text">phone: ${ee.phone}</span>
            <span class="kurdish-text">${ee.address}</span>
            <span class="kurdish-text">phone: ${ee.phone2}</span>
          </div>
  
          <div class="powered-by">
            <p>Powered by ZAGROS SOLUTIONS</p>
          </div>
        </body>
      </html>
    `))}}},disabled:_,className:`flex items-center gap-2 text-white text-sm font-semibold py-2 px-5 rounded-xl shadow transition ${2===m?"bg-indigo-500 hover:bg-indigo-600":"bg-purple-500 hover:bg-purple-600"} ${_?"opacity-75 cursor-not-allowed":""}`,children:[(0,t.jsx)(S.Printer,{className:"w-4 h-4"}),2===m?"Print Lab Invoice":"Print Diagnosis Invoice"]}),(0,t.jsx)("button",{onClick:ea,disabled:_,className:`flex items-center gap-2 ${_?"bg-gray-500":es.button} text-white text-sm font-semibold py-2 px-6 rounded-xl shadow transition`,children:_?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsxs)("svg",{className:"animate-spin -ml-1 mr-2 h-4 w-4 text-white",xmlns:"http://www.w3.org/2000/svg",fill:"none",viewBox:"0 0 24 24",children:[(0,t.jsx)("circle",{className:"opacity-25",cx:"12",cy:"12",r:"10",stroke:"currentColor",strokeWidth:"4"}),(0,t.jsx)("path",{className:"opacity-75",fill:"currentColor",d:"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"})]}),"Saving..."]}):(0,t.jsxs)(t.Fragment,{children:["nurse"===e.role?"Save":m===P.length-1?"Complete":"Next","nurse"!==e.role&&(0,t.jsx)(v,{className:"w-4 h-4"})]})})]})]})]}):(0,t.jsxs)("div",{className:"p-6 max-w-5xl mx-auto text-center py-20",children:[(0,t.jsx)("div",{className:"text-red-500 mb-4",children:(0,t.jsx)("svg",{xmlns:"http://www.w3.org/2000/svg",className:"h-16 w-16 mx-auto",fill:"none",viewBox:"0 0 24 24",stroke:"currentColor",children:(0,t.jsx)("path",{strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:2,d:"M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"})})}),(0,t.jsx)("h2",{className:"text-xl font-semibold text-gray-800 mb-2",children:"Patient Not Found"}),(0,t.jsxs)("p",{className:"text-gray-600 mb-6",children:["The patient with ID ",l," could not be found"]}),(0,t.jsx)("button",{onClick:()=>d.push("/patients"),className:"px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition",children:"Back to Patients List"})]})};e.s(["default",0,function(){return(0,t.jsx)(l.default,{children:(0,t.jsx)(d.default,{children:(0,t.jsx)(M,{})})})}],82072)}]);