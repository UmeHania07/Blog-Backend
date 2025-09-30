import DataUriParser from "datauri/parser.js"
import path from "path"

//Iska kaam hota hai: file ko URI string mein convert karna.
const parser = new DataUriParser()

const getDataUri = (file) => {
    //path.extname(...) Yeh naam me se extension nikalta hai (e.g., ".jpg")
    const extName = path.extname(file.originalname).toString();
    //File ka temporary data jo binary form mein hota hai — RAM (memory) ke andar hota hai, kisi folder mein save nahi hota.
    //.content Bas sirf URI string return karta hai
    //File ka extension aur data leke Base64 URI mai convert krta hai
    return parser.format(extName, file.buffer).content;
};

export default getDataUri;  