const mailTemplateHTMLBody = (innerHTML: string) => {
  return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
  <html xmlns="http://www.w3.org/1999/xhtml" lang="en-GB">
    <head>
      <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
      <title>BabyWise - Tryghed lige ved h&aelig;nden</title>
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <link rel="preconnect" href="https://fonts.gstatic.com">
      <link href="https://fonts.googleapis.com/css2?family=Quicksand&display=swap" rel="stylesheet">
    </head>
    <body style="margin: 0; padding: 0; background-color: #f8f5e8; font-family: 'Quicksand', sans-serif; color: #6D6D6D;">
    ${innerHTML}    
    <table
    role="presentation"
    cellpadding="0"
    cellspacing="0"
    width="100%">
    <tr>
        <td>&nbsp;</td>
        <td style=" text-align: center;"> 
          <img style="width: 260px; margin: 1em;" alt="" src="http://www.babywise.dk/wp-content/uploads/2019/12/BabyWise_logo.png" title="Babywise">     
          <br/>      
          <i style="font-size: 0.8em;">Vi h&aring;ber det har v&aelig;ret en god oplevelse. Vi modtager meget gerne feedback p&aring; <a href="mailto:kontakt@babywise.dk">kontakt@babywise.dk</a>.</i>
          <br/><br/>
          <p>Med venlig hilsen</p>
          <p>Team BabyWise.</p>
          <p><a href="https://www.babywise.dk/">www.babywise.dk</a></p><br/>    
          <p>F&oslash;lg os p&aring; <a href="https://www.facebook.com/BabyWise.dk/">Facebook</a> og <a href="https://www.instagram.com/babywise.dk/">Instagram</a></p>
          <p>Babywise IVS CVR-nr: 39945665</p>
        </td>
        <td>&nbsp;</td>
    </tr>
    </table>
</body>
</html>
`;
};

export default mailTemplateHTMLBody;
