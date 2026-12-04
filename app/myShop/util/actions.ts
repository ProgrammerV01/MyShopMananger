'use server'
import {neon} from "@neondatabase/serverless"
import z from "zod";
const sql = neon(process.env.DATABASE_URL!);
type FormState={error:null|string};

import bcrypt from "bcryptjs";


import { redirect } from "next/navigation";

export async function  loginAction(prevState:null|FormState,data:FormData):Promise<FormState>{
const dataObject={id:data.get("user_id") ,
password:data.get("user_password")
}
try{
const schema=z.object({id:z.string().min(1),password:z.string()});
const parser=schema.safeParse(dataObject);

if(!parser.success){
return {error:"could not parse the data"}
}
    const fetchHashedPass=await sql.query('SELECT password FROM users WHERE id=$1',[parser.data.id])
   
   if(fetchHashedPass[0]!=null){
const check=await bcrypt.compare(parser.data.password,fetchHashedPass[0].password);

if(!check){
return {error:"some issues , or wrong pass"};
}

//session cookie +auth//
   }
    else{
        throw new Error("There was an error in fetching the required data.")
    }

}
catch(err){
   return {error:"You have passed the wrong type of inputs!"}
}
redirect("/myShop/main")
}
/*export async function signUpAction(prevstate:null|FormState,data:FormData):Promise<FormState>
{
const data2Object={
id:data.get("user_id"),
password:data.get("user_password"),
association:data.get("association"),email:data.get("email")
}
const schema=z.object({id:z.string().min(1),password:z.string().min(8),association:z.string.min(2),email:z.string().min(10)})
const parser=schema.safeParse(data2Object);
if(!parser)return {error:"Could not parse the data"}

}*/