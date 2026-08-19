export default function getPregnantMail(pregnantName: string, midwifeName: string, startTime: string) {
    return `<html>
    <head>
        <meta content="text/html; charset=UTF-8" http-equiv="content-type">
        <style type="text/css">ol {
            margin: 0;
            padding: 0
        }
    
        table td, table th {
            padding: 0
        }
    
        .c8 {
            padding-top: 0pt;
            padding-bottom: 0pt;
            line-height: 1.15;
            orphans: 2;
            widows: 2;
            text-align: center
        }
    
        body {
            background-color: #ffffff;
            padding: 10px
        }
    
        li {
            color: #000000;
            font-size: 11pt;
            font-family: "Arial"
        }
    
        p {
            margin: 0;
            color: #000000;
            font-size: 11pt;
            font-family: "Arial"
        }
        </style>
    </head>
    <body>
    <p class="c8"><span
            style="overflow: hidden; display: inline-block; margin: 0.00px 0.00px; border: 0.00px solid #000000; transform: rotate(0.00rad) translateZ(0px); -webkit-transform: rotate(0.00rad) translateZ(0px); width: 72.50px; height: 68.81px;"><img
            alt="" src="https://www.babywise.dk/wp-content/uploads/2019/05/logo_no_bg-uai-258x258.png"
            style="width: 72.50px; height: 68.81px; margin-left: 0.00px; margin-top: 0.00px; transform: rotate(0.00rad) translateZ(0px); -webkit-transform: rotate(0.00rad) translateZ(0px);"
            title=""></span></p>
    <p>K&aelig;re ${pregnantName}.</p><br>
    <p>Tak for du benyttede vores service - det er vi glade for. Du snakkede den ${startTime} med ${midwifeName}. Prisen for videokonsultationen er kr. 149,00 inkl. moms, som er trukket p&aring; dit kreditkort.</p><br>
    <p>Vi vil meget gerne have feedback fra dig - det tager kun 2 min. <a href="https://surveyhero.com/c/BabyWise-feedback-efter-konsultation">Benyt venligst dette link</a></p><br>
    <p>Hvis du mod forventning ikke var tilfreds med konsultationen eller der opstod tekniske problemer s&aring; kontakt os venligst p&aring; <a href="mailto:kontakt@babywise.dk">kontakt@babywise.dk</a></p><br>
    <p>Med venlig hilsen</p>
    <p>Team BabyWise</p>
    <p>F&oslash;lg os p&aring; Facebook og Instagram</p>
    <p>APIOS IVS CVR-nr: 39945665</p>
</body>
</html>
`
}