(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,71689,e=>{"use strict";let t=(0,e.i(75254).default)("arrow-left",[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]]);e.s(["ArrowLeft",0,t],71689)},72458,e=>{"use strict";var t=e.i(43476),i=e.i(71645),s=e.i(18566),a=e.i(93407),o=e.i(20376),r=e.i(83494),n=e.i(5766),l=e.i(78534),d=e.i(96681),c=e.i(7657),p=e.i(62536),m=e.i(64462),g=e.i(49808),x=e.i(57135),h=e.i(27591),b=e.i(82514),u=e.i(34821),f=e.i(41179),v=e.i(60759),y=e.i(46932),w=e.i(43432),j=e.i(25979),k=e.i(59386),N=e.i(74457),C=e.i(61574),$=e.i(17574),T=e.i(3281),z=e.i(12156),S=e.i(20286),I=e.i(74323),D=e.i(63921),D=D;let P=["Vitals","Medical History","Investigation","Diagnosis & Treatment"],H={0:p.IdentificationIcon,1:m.ClipboardDocumentCheckIcon,2:g.WrenchScrewdriverIcon,3:$.ShieldPlus},L={0:"pink",1:"orange",2:"blue",3:"green"},R=e=>{switch(e){case"pink":return{ring:"focus:ring-pink-500",border:"focus:border-pink-500",bg:"bg-pink-500",text:"text-pink-600",bar:"bg-pink-500",hover:"hover:bg-pink-600",button:"bg-pink-600 hover:bg-pink-700"};case"orange":return{ring:"focus:ring-orange-500",border:"focus:border-orange-500",bg:"bg-orange-500",text:"text-orange-600",bar:"bg-orange-500",hover:"hover:bg-orange-600",button:"bg-orange-600 hover:bg-orange-700"};case"blue":return{ring:"focus:ring-blue-500",border:"focus:border-blue-500",bg:"bg-blue-500",text:"text-blue-600",bar:"bg-blue-500",hover:"hover:bg-blue-600",button:"bg-blue-600 hover:bg-blue-700"};case"green":return{ring:"focus:ring-green-500",border:"focus:border-green-500",bg:"bg-green-500",text:"text-green-600",bar:"bg-green-500",hover:"hover:bg-green-600",button:"bg-green-600 hover:bg-green-700"};default:return{ring:"",border:"",bg:"bg-gray-300",text:"text-gray-500",bar:"",hover:"",button:""}}},M=()=>{let e=(0,s.useRouter)(),[l,d]=(0,i.useState)(0),[p,m]=(0,i.useState)({vital:{},medicalHistory:{},investigation:{labTests:[],images:[],notes:""},diagnosisTreatment:{diagnosis:""}}),[g,$]=(0,i.useState)([]),[M,A]=(0,i.useState)({name:"",dosage:"",usage:""}),[B,_]=(0,i.useState)(null),[E,O]=(0,i.useState)(!0),[F,U]=(0,i.useState)(!1),{user:G}=(0,i.useContext)(r.AuthContext),V=!!G&&"doctor"===G.role,{id:W}=(0,s.useParams)(),[Y,Z]=(0,i.useState)({}),[K,q]=(0,i.useState)(!1),Q={name:"MediCare Clinic",logo:"/assets/logo.png",address:"سەنتەری سۆز بەرامبەر فریاکەوتنی کۆن ",phone:"0750 219 0311",phone2:"0750 887 9232"};function J(e){let t=new Date(e),i=new Date,s=i.getFullYear()-t.getFullYear();return!(i.getMonth()>t.getMonth()||i.getMonth()===t.getMonth()&&i.getDate()>=t.getDate())&&s--,s}let X=e=>{let t=document.createElement("iframe");t.style.position="fixed",t.style.right="0",t.style.bottom="0",t.style.width="0",t.style.height="0",t.style.border="0",document.body.appendChild(t);let i=t.contentWindow.document;i.open(),i.write(e),i.close(),t.onload=()=>{setTimeout(()=>{t.contentWindow.focus(),t.contentWindow.print(),setTimeout(()=>{document.body.removeChild(t)},1e3)},500)}};(0,i.useEffect)(()=>{(async()=>{try{O(!0);let t=(await o.default.get(`/appointments/${W}`)).data,i={vital:0,medicalHistory:1,investigation:2,diagnosisTreatment:3},s=t.currentStage?i[t.currentStage]??0:t.step??0;if(G&&"nurse"===G.role&&s>0){n.default.error("You don't have permission to view or edit this appointment beyond the Vitals stage.");let i=t.patient_id||(t.patient?t.patient._id||t.patient.id||t.patient:"");e.push(`/patients/${i}`);return}let a={vital:t.vital||{},medicalHistory:t.medicalHistory||{},investigation:t.investigation||{labTests:[],images:[],notes:""},diagnosisTreatment:t.diagnosisTreatment||{diagnosis:""},currentStage:t.currentStage||"vital"};m(a),t.diagnosisTreatment?.medications?$(t.diagnosisTreatment.medications):t.diagnosisTreatment?.treatment&&$([{name:"Treatment",dosage:"",usage:t.diagnosisTreatment.treatment}]),d(V&&i[t.currentStage]||0);let r=t.patient_id||(t.patient?t.patient._id||t.patient.id||t.patient:""),l=await o.default.get(`/patients/${r}`);_(l.data)}catch(e){console.error("Error fetching data:",e),n.default.error("Failed to load data")}finally{O(!1)}})()},[W,V,G,e]);let ee=async()=>{U(!0),q(!1);let e={0:"vital",1:"medicalHistory",2:"investigation",3:"diagnosisTreatment"}[l]||"vital",t={...p};t.investigation?.images&&(t.investigation.images=t.investigation.images.filter(e=>"string"==typeof e)),t.diagnosisTreatment={...t.diagnosisTreatment,medications:g};let i={...t,currentStage:e};try{return(await o.default.put(`/appointments/${W}`,i)).data}catch(e){return console.error("Save failed:",e),n.default.error("Failed to save data"),null}finally{U(!1)}},et=async()=>{if(!V&&l>=1)return void n.default.error("You don't have permission to proceed beyond the Vitals step.");q(!1),U(!0);try{if(await ee(),2===l){let e=(p?.investigation?.images||[]).filter(e=>e instanceof File);if(e.length>0)for(let t of e){let e=new FormData;e.append("photo",t),await o.default.post(`/appointments/${W}/upload-photo`,e,{headers:{"Content-Type":"multipart/form-data"}})}}V&&l<P.length-1?d(l+1):e.push(`/patients/${B.id||B._id}`)}catch(e){console.error("Error saving data:",e),n.default.error("Failed to save data")}finally{U(!1)}},ei=(e,t,i)=>{m(s=>({...s,[e]:{...s[e],[t]:i}}))},es=e=>{m(t=>({...t,investigation:e}))},ea=e=>{let{name:t,value:i}=e.target;A(e=>({...e,[t]:i}))},eo=()=>{M.name.trim()&&($(e=>[...e,M]),A({name:"",dosage:"",usage:""}))},er=R(L[l]),en={weight:(0,t.jsx)(k.Ruler,{className:`w-5 h-5 inline-block mr-1 ${er.text}`}),height:(0,t.jsx)(h.UserIcon,{className:`w-5 h-5 inline-block mr-1 ${er.text}`}),temperature:(0,t.jsx)(j.ThermometerSun,{className:`w-5 h-5 inline-block mr-1 ${er.text}`}),pulse:(0,t.jsx)(b.HeartIcon,{className:`w-5 h-5 inline-block mr-1 ${er.text}`}),oxygenRate:(0,t.jsx)(u.CloudIcon,{className:`w-5 h-5 inline-block mr-1 ${er.text}`}),bloodPressure:(0,t.jsx)(C.HeartPulse,{className:`w-5 h-5 inline-block mr-1 ${er.text}`}),chiefComplain:(0,t.jsx)(f.ClipboardDocumentListIcon,{className:`w-5 h-5 inline-block mr-1 ${er.text}`}),historyOfPresentIllness:(0,t.jsx)(f.ClipboardDocumentListIcon,{className:`w-5 h-5 inline-block mr-1 ${er.text}`}),physicalExamination:(0,t.jsx)(f.ClipboardDocumentListIcon,{className:`w-5 h-5 inline-block mr-1 ${er.text}`}),pmh:(0,t.jsx)(f.ClipboardDocumentListIcon,{className:`w-5 h-5 inline-block mr-1 ${er.text}`}),psh:(0,t.jsx)(f.ClipboardDocumentListIcon,{className:`w-5 h-5 inline-block mr-1 ${er.text}`}),dh:(0,t.jsx)(f.ClipboardDocumentListIcon,{className:`w-5 h-5 inline-block mr-1 ${er.text}`}),familyHistory:(0,t.jsx)(f.ClipboardDocumentListIcon,{className:`w-5 h-5 inline-block mr-1 ${er.text}`}),socialHistory:(0,t.jsx)(f.ClipboardDocumentListIcon,{className:`w-5 h-5 inline-block mr-1 ${er.text}`}),diagnosis:(0,t.jsx)(S.Stethoscope,{className:`w-5 h-5 inline-block mr-1 ${er.text}`})},el=()=>{let e=`mt-1 block w-full rounded-md border border-gray-300 focus:outline-none ${R(L[0]).border} ${R(L[0]).ring} 
      px-3 py-2 transition-all duration-300`;return(0,t.jsx)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[{field:"weight",label:"Weight (kg)"},{field:"height",label:"Height (cm)"},{field:"temperature",label:"Temperature (°C)"},{field:"pulse",label:"Pulse (bpm)"},{field:"oxygenRate",label:"Oxygen Rate (%)"},{field:"bloodPressure",label:"Blood Pressure (mmHg)"}].map(({field:i,label:s})=>(0,t.jsxs)("div",{children:[(0,t.jsxs)("label",{className:"block text-sm font-medium text-gray-700 select-none",children:[en[i]," ",s]}),(0,t.jsx)("input",{className:e,type:"bloodPressure"===i?"text":"number",step:"temperature"===i?"0.1":"1",value:p.vital[i]||"",onChange:e=>ei("vital",i,e.target.value)}),Y[i]&&(0,t.jsx)("p",{className:"mt-1 text-sm text-red-600",children:Y[i]})]},i))})};return E?(0,t.jsx)("div",{className:"p-6 max-w-5xl mx-auto flex justify-center items-center h-64",children:(0,t.jsxs)("div",{className:"text-center",children:[(0,t.jsx)("div",{className:"animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"}),(0,t.jsx)("p",{className:"mt-4 text-gray-600",children:"Loading patient data..."})]})}):B?(0,t.jsxs)("div",{className:"p-6 max-w-5xl mx-auto",children:[(0,t.jsxs)("button",{onClick:()=>e.push(`/patients/${B.id||B._id}`),className:"flex items-center mb-6 text-gray-600 hover:text-gray-900 transition",children:[(0,t.jsx)(x.ArrowLeftIcon,{className:"w-5 h-5 mr-2"}),"Back to Patient Profile"]}),(0,t.jsxs)("div",{className:"flex sm:flex-row sm:items-center space-x-8 mb-10",children:[(0,t.jsx)("img",{src:`https://ui-avatars.com/api/?name=${B.name?B.name:"uf"}&background=3b82f6&color=fff`,alt:B.name,className:"w-24 h-24 rounded-full shadow-md mb-4 sm:mb-0"}),(0,t.jsxs)("div",{className:"flex-1 space-y-2",children:[(0,t.jsx)("h1",{className:"text-2xl font-semibold text-gray-900",children:B.name}),(0,t.jsxs)("p",{className:"flex items-center text-gray-600 space-x-2",children:[(0,t.jsx)(w.Phone,{size:16}),(0,t.jsx)("span",{children:B.phone})]}),(0,t.jsxs)("p",{className:"flex items-center text-gray-600 space-x-2",children:[(0,t.jsx)(N.Cake,{size:16}),(0,t.jsxs)("span",{children:[J(B.birthDate)," years old"]})]}),(0,t.jsxs)("p",{className:"flex items-center text-gray-600 space-x-2",children:[(0,t.jsx)(C.HeartPulse,{size:16}),(0,t.jsxs)("span",{children:["Blood Type: ",B.bloodType||"Unknown"]})]})]})]}),!!V&&(0,t.jsx)("div",{className:"mb-10",children:(0,t.jsx)("div",{className:"flex items-center justify-between text-center relative",children:P.map((e,s)=>{let a=H[s],o=s<l,r=s===l,n=!V&&s>0,d=L[s],p=o||r?`bg-${d}-500`:"bg-gray-300",m=o||r?`text-${d}-600`:"text-gray-500";return(0,t.jsxs)(i.default.Fragment,{children:[(0,t.jsxs)("div",{className:"flex flex-col items-center z-10 w-24",children:[(0,t.jsx)("div",{className:`w-10 h-10 flex items-center justify-center rounded-full ${p}`,children:n?(0,t.jsx)(c.LockClosedIcon,{className:"w-5 h-5 text-white"}):(0,t.jsx)(a,{className:"w-5 h-5 text-white"})}),(0,t.jsx)("span",{className:`mt-1 text-xs font-medium ${m}`,children:e})]}),s<P.length-1&&(0,t.jsx)("div",{className:"flex-1 mx-2 h-1 rounded-full bg-gray-300 relative overflow-hidden",children:(0,t.jsx)("div",{className:`absolute top-0 left-0 h-full transition-all duration-500 ease-in-out rounded-full ${s<l?`bg-${d}-500 w-full`:"bg-transparent w-0"}`})})]},s)})})}),K&&(0,t.jsx)("div",{className:"mb-4 p-3 bg-red-50 border border-red-200 rounded-md",children:(0,t.jsxs)("p",{className:"text-red-700 flex items-center",children:[(0,t.jsx)("svg",{className:"w-5 h-5 mr-2",fill:"none",stroke:"currentColor",viewBox:"0 0 24 24",xmlns:"http://www.w3.org/2000/svg",children:(0,t.jsx)("path",{strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"2",d:"M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"})}),"Please fill in all required fields"]})}),(0,t.jsx)(y.motion.div,{initial:{opacity:0,y:10},animate:{opacity:1,y:0},transition:{duration:.3},className:"bg-white rounded-xl p-6 border-gray-200",children:V?(()=>{let e=`mt-1 block w-full rounded-md border border-gray-300 focus:outline-none ${er.border} ${er.ring} px-3 py-2 transition-all duration-300`;switch(l){case 0:return el();case 1:return(0,t.jsx)("div",{className:"grid grid-cols-1 gap-4",children:[{field:"chiefComplain",label:"Chief Complain"},{field:"historyOfPresentIllness",label:"History of Present Illness"},{field:"pmh",label:"Past Medical History (PMH)"},{field:"psh",label:"Past Surgical History (PSH)"},{field:"dh",label:"Drug History (DH)"},{field:"familyHistory",label:"Family History"},{field:"socialHistory",label:"Social History"},{field:"physicalExamination",label:"Physical Examination"}].map(({field:i,label:s})=>(0,t.jsxs)("div",{children:[(0,t.jsxs)("label",{className:"block text-sm font-medium text-gray-700 select-none",children:[en[i]," ",s]}),(0,t.jsx)("textarea",{className:e+" resize-y min-h-[100px]",value:p.medicalHistory[i]||"",onChange:e=>ei("medicalHistory",i,e.target.value)}),Y[i]&&(0,t.jsx)("p",{className:"mt-1 text-sm text-red-600",children:Y[i]})]},i))});case 2:return(0,t.jsx)(a.default,{investigationData:p.investigation,onChange:es});case 3:return(0,t.jsxs)("div",{className:"grid grid-cols-1 gap-4",children:[(0,t.jsxs)("div",{children:[(0,t.jsxs)("label",{className:"block text-sm font-medium text-gray-700 select-none",children:[en.diagnosis," Diagnosis"]}),(0,t.jsx)("textarea",{className:e+" resize-y min-h-[100px]",value:p.diagnosisTreatment.diagnosis||"",onChange:e=>ei("diagnosisTreatment","diagnosis",e.target.value)}),Y.diagnosis&&(0,t.jsx)("p",{className:"mt-1 text-sm text-red-600",children:Y.diagnosis})]}),(0,t.jsxs)("div",{children:[(0,t.jsxs)("label",{className:"block text-sm font-medium text-gray-700 select-none mb-4",children:[(0,t.jsx)(z.Pill,{className:"w-5 h-5 inline-block mr-1 text-green-600"}),"Medications",(0,t.jsx)("span",{className:"text-red-500 ml-1",children:"*"})]}),(0,t.jsx)("div",{className:"mb-6 border rounded-lg divide-y",children:g.length>0?g.map((e,i)=>(0,t.jsxs)("div",{className:"p-4 flex justify-between items-center hover:bg-gray-50",children:[(0,t.jsxs)("div",{children:[(0,t.jsx)("div",{className:"font-medium text-gray-900",children:e.name}),(0,t.jsxs)("div",{className:"text-sm text-gray-600",children:[(0,t.jsx)("span",{className:"font-medium",children:"Dosage:"})," ",e.dosage||"Not specified"]}),(0,t.jsxs)("div",{className:"text-sm text-gray-600 mt-1",children:[(0,t.jsx)("span",{className:"font-medium",children:"Usage:"})," ",e.usage]})]}),(0,t.jsx)("button",{type:"button",onClick:()=>{$(e=>e.filter((e,t)=>t!==i))},className:"text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50",children:(0,t.jsx)(v.TrashIcon,{className:"w-5 h-5"})})]},i)):(0,t.jsx)("div",{className:"p-4 text-center text-gray-500 italic",children:"No medications added yet"})}),Y.medications&&(0,t.jsx)("p",{className:"mt-1 text-sm text-red-600",children:Y.medications}),(0,t.jsxs)("div",{className:"bg-gray-50 p-4 rounded-lg",children:[(0,t.jsx)("h3",{className:"text-sm font-medium text-gray-700 mb-3",children:"Add New Medication"}),(0,t.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-4",children:[(0,t.jsxs)("div",{children:[(0,t.jsx)("label",{className:"block text-xs font-medium text-gray-500 uppercase",children:"Medicine Name"}),(0,t.jsx)("input",{name:"name",value:M.name,onChange:ea,className:`${e} text-sm`,placeholder:"e.g., Amoxicillin"})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)("label",{className:"block text-xs font-medium text-gray-500 uppercase",children:"Dosage"}),(0,t.jsx)("input",{name:"dosage",value:M.dosage,onChange:ea,className:`${e} text-sm`,placeholder:"e.g., 500mg"})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)("label",{className:"block text-xs font-medium text-gray-500 uppercase",children:"Usage Instructions"}),(0,t.jsx)("input",{name:"usage",value:M.usage,onChange:ea,className:`${e} text-sm`,placeholder:"e.g., Twice daily after meals"})]})]}),(0,t.jsxs)("button",{type:"button",onClick:eo,disabled:!M.name.trim(),className:`mt-4 flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${M.name.trim()?"bg-green-600 hover:bg-green-700":"bg-gray-400 cursor-not-allowed"}`,children:[(0,t.jsx)(I.PlusCircle,{className:"w-4 h-4 mr-2"}),"Add Medication"]})]})]})]});default:return null}})():el()},V?l:0),(0,t.jsxs)("div",{className:"mt-10 flex justify-between items-center",children:[(0,t.jsxs)("button",{onClick:()=>d(e=>Math.max(0,e-1)),disabled:0===l||!V||F,className:`flex items-center gap-2 px-6 py-2 rounded-xl font-medium transition text-sm ${0===l||!V||F?"bg-gray-200 text-gray-400 cursor-not-allowed":"bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"}`,children:[(0,t.jsx)(x.ArrowLeftIcon,{className:"w-4 h-4"}),"Back"]}),(0,t.jsxs)("div",{className:"flex gap-3 items-center",children:[(2===l||3===l)&&(0,t.jsxs)("button",{onClick:()=>{var e,t;if(B){if(2===l){let t,i;X((e=p.investigation||{labTests:[],notes:""},t=(e.labTests||[]).map((e,t)=>`
      <tr><td>${t+1}</td><td>${e}</td></tr>
    `).join("")||"<tr><td>0</td><td>No lab tests requested</td></tr>",i=new Date().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"}),`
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
              top: 20px;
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
          <img src="${Q.logo}" class="watermark" alt="Watermark">
  
          <div class="print-container">
            <img src="${Q.logo}" class="top-left-logo" alt="Clinic Logo">
  
            <div class="header">
              <h3 class="kurdish-text subtitle" style="font-size:24px">دکتۆر</h3>
              <h1 class="kurdish-text title" style="font-size:32px">ریڤان نا‌صڕ باڵەکی</h1>
              <h3 class="kurdish-text subtitle">
                دکۆرا (بۆرد) لە نەخۆشیەکانی هەناو و سینگ و دڵ و شەکرە و کوێرە ڕژێنەکان و بەرزی پەستانی خوێن<br>
                M.B.Ch.B (HMU), F.K.H.C.M.S (Internist)<br>
              </h3>
            </div>

            <div class="address">
              <p class="kurdish-text">${i}</p>
            </div>
            <svg class="addressIcon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M12 21C15.5 17.4 19 14.1764 19 10.2C19 6.22355 15.866 3 12 3C8.13401 3 5 6.22355 5 10.2C5 14.1764 8.5 17.4 12 21Z" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M12 12C13.1046 12 14 11.1046 14 10C14 8.89543 13.1046 8 12 8C10.8954 8 10 8.89543 10 10C10 11.1046 10.8954 12 12 12Z" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>

            <div class="section-title">PATIENT INFORMATION</div>
            <div class="patient-info">
              <div>
                <p><strong>Name:</strong> ${B.name}</p>
                <p><strong>Age:</strong> ${J(B.birthDate)} years</p>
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
            <span class="kurdish-text">phone: ${Q.phone}</span>
            <span class="kurdish-text">${Q.address}</span>
            <span class="kurdish-text">phone: ${Q.phone2}</span>
          </div>
  
          <div class="powered-by">
            <p>Powered by ZAGROS SOLUTIONS</p>
          </div>
        </body>
      </html>
    `))}else if(3===l){let e,i;X((t=p.diagnosisTreatment.diagnosis||"",e=g.map((e,t)=>`
      <tr>
        <td>${t+1}</td>
        <td>${e.name}</td>
        <td>${e.dosage}</td>
        <td>${e.usage}</td>
      </tr>
    `).join(""),i=new Date().toLocaleDateString(),`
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
              top: 20px;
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
          <img src="${Q.logo}" class="watermark" alt="Watermark">
  
          <div class="print-container">
            <img src="${Q.logo}" class="top-left-logo" alt="Clinic Logo">
  
            <div class="header">
              <h3 class="kurdish-text subtitle" style="font-size:24px">دکتۆر</h3>
              <h1 class="kurdish-text title" style="font-size:32px">ریڤان نا‌صڕ باڵەکی</h1>
              <h3 class="kurdish-text subtitle">
                دکۆرا (بۆرد) لە نەخۆشیەکانی هەناو و سینگ و دڵ و شەکرە و کوێرە ڕژێنەکان و بەرزی پەستانی خوێن<br>
                M.B.Ch.B (HMU), F.K.H.C.M.S (Internist)<br>
              </h3>
            </div>

            <div class="address">
              <p class="kurdish-text">${i}</p>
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
                <p><strong>Age:</strong> ${J(B.birthDate)} years</p>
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
            <span class="kurdish-text">phone: ${Q.phone}</span>
            <span class="kurdish-text">${Q.address}</span>
            <span class="kurdish-text">phone: ${Q.phone2}</span>
          </div>
  
          <div class="powered-by">
            <p>Powered by ZAGROS SOLUTIONS</p>
          </div>
        </body>
      </html>
    `))}}},disabled:F,className:`flex items-center gap-2 text-white text-sm font-semibold py-2 px-5 rounded-xl shadow transition ${2===l?"bg-indigo-500 hover:bg-indigo-600":"bg-purple-500 hover:bg-purple-600"} ${F?"opacity-75 cursor-not-allowed":""}`,children:[(0,t.jsx)(T.Printer,{className:"w-4 h-4"}),2===l?"Print Lab Invoice":"Print Diagnosis Invoice"]}),(0,t.jsx)("button",{onClick:et,disabled:F,className:`flex items-center gap-2 ${F?"bg-gray-500":er.button} text-white text-sm font-semibold py-2 px-6 rounded-xl shadow transition`,children:F?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsxs)("svg",{className:"animate-spin -ml-1 mr-2 h-4 w-4 text-white",xmlns:"http://www.w3.org/2000/svg",fill:"none",viewBox:"0 0 24 24",children:[(0,t.jsx)("circle",{className:"opacity-25",cx:"12",cy:"12",r:"10",stroke:"currentColor",strokeWidth:"4"}),(0,t.jsx)("path",{className:"opacity-75",fill:"currentColor",d:"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"})]}),"Saving..."]}):(0,t.jsxs)(t.Fragment,{children:[V?l===P.length-1?"Complete":"Next":"Save",V&&(0,t.jsx)(D.default,{className:"w-4 h-4"})]})})]})]})]}):(0,t.jsxs)("div",{className:"flex flex-col items-center justify-center py-20",children:[(0,t.jsx)("h2",{className:"text-xl font-semibold text-gray-800 mb-2",children:"Patient Not Found"}),(0,t.jsx)("p",{className:"text-gray-600 mb-6",children:"The patient could not be found"}),(0,t.jsx)("button",{onClick:()=>e.push("/patients"),className:"px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition",children:"Back to Patients List"})]})};e.s(["default",0,function(){return(0,t.jsx)(l.default,{children:(0,t.jsx)(d.default,{children:(0,t.jsx)(M,{})})})}],72458)}]);