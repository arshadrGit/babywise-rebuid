export default function getMidwifeMail(midwifeName: string, pregnantName: string, startTime: string, endTime: string) {
    return `<html>
    <head>
        <meta content="text/html; charset=UTF-8" http-equiv="content-type">
        <style type="text/css">ol {
            margin: 0;
            padding: 0
        }    
        .c3 {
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
    <body class="c4">
        <p class="c3"><span
                style="overflow: hidden; display: inline-block; margin: 0.00px 0.00px; border: 0.00px solid #000000; transform: rotate(0.00rad) translateZ(0px); -webkit-transform: rotate(0.00rad) translateZ(0px); width: 57.50px; height: 54.78px;"><img
                alt="" src="https://www.babywise.dk/wp-content/uploads/2019/05/logo_no_bg-uai-258x258.png"
                style="width: 57.50px; height: 54.78px; margin-left: 0.00px; margin-top: 0.00px; transform: rotate(0.00rad) translateZ(0px); -webkit-transform: rotate(0.00rad) translateZ(0px);"
                title=""></span></p>
                <p>K&aelig;re ${midwifeName}</p><br>
        <p>Du har i dag haft en videokonsultation med ${pregnantName}.</p>
        <p>Konsultationen startede ${startTime} og sluttede ${endTime}.</p><br>
        <p>Vi vil meget gerne have feedback fra dig, når dagens konsultationer er omme - det tager kun 5 min. <a href="https://surveyhero.com/c/BabyWise-feedback-efter-dagens-konsultationer">Benyt venligst dette link</a></p><br>
        <p>Vi h&aring;ber det har v&aelig;ret en god oplevelse. Vi modtager meget gerne feedback p&aring; feedback@babywise.dk.</p>
        <br>
        <p>Med venlig hilsen</p>
        <p>Team BabyWise.</p>
    </body>
    </html>
    `
}