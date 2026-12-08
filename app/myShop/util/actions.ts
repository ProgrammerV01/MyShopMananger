'use server'
import {neon} from "@neondatabase/serverless"
import z from "zod";
import { Resend } from "resend";
import { cookies } from "next/headers";
const sql = neon(process.env.DATABASE_URL!);
type FormState={error:null|string};
const resend=new Resend(process.env.firstKey)
import bcrypt from "bcryptjs";
import { jwtVerify,SignJWT } from "jose";
const tokenType = z.enum(["reset", "login"]);

import { redirect } from "next/navigation";
import { env } from "process";
import { parse } from "path";
const secret =new TextEncoder().encode(process.env.SECRET)
export async function createToken(userId: string) {
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret);
}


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
    const fetchedData=await sql.query('SELECT password FROM users WHERE id=$1',[parser.data.id])
   
   if(fetchedData[0]!=null&&fetchedData[0].verified===true){
const check=await bcrypt.compare(parser.data.password,fetchedData[0].password);

if(!check){
return {error:"some issues , or wrong pass"};
}

//session cookie +auth//
const token=await createToken(parser.data.id)
const cookieStore=await cookies();
cookieStore.set('session',token,{
  httpOnly: true,  
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7  
})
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



export async function signUpAction(prevstate:null|FormState,data:FormData):Promise<FormState>
{ 
const data2Object={
id:data.get("user_id"),
password:data.get("user_password"),
association:data.get("association"),email:data.get("email")
}
const schema=z.object({id:z.string().min(1),password:z.string().min(8),association:z.string,email:z.string().min(10)})
const parser=schema.safeParse(data2Object);
const bytes= crypto.getRandomValues(new Uint8Array(32))
const eToken= Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
const date=new Date();
const iso=date.toISOString();

const types=['reset','login'];
const thirty_min=1000*30*60;
const expire=new Date(Date.now() + thirty_min)
const expireIso=expire.toISOString()
if(!parser.data)return {error:"Could not parse the data"}
try{
  const insertTok=await sql.query('INSERT INTO tokens(token,expires_at,created_at,type,user_email) VALUES($1,$2,$3,$4,$5) return id',[eToken,expireIso,iso,types[1],parser.data.email])
      if (!insertTok[0]) return {error:"Could not insert the token"}
  const checkDb=await sql.query('SELECT * FROM users WHERE email = $1',[parser.data.email]);
const hashedToken=await bcrypt.hash(eToken,10)
       if(checkDb[0]) {
       const {data,error}=await resend.emails.send({
to:"switchaddress26@gmail.com",
from:"onboarding@resend.dev",
        html:`<div><h2></h2><p>An attempt to create a new account using the email was made.We require from you to choose between logging in directely or resetting your password first by clicking on the links below:</p><a href="//https/myShop/resetOrLogin?token=${hashedToken}">Go to page</a></div>`,
subject:"Reset password or Login"
       })
       if(error) return {error:`${error}`}
       return {error:null}
      
      
      } 
      const {data,error}=await resend.emails.send({
        from:"onboarding@resend.dev",
        to:"switchaddress26@gmail.com",
        html:`<div><h2></h2><p>To authenticate that you have access to this email , click on the button bellow</p><a href="//https/myShop/auth?token=${hashedToken}"></a></div>`,
        subject:"Authenticate owner"
      })
       if(error) return {error:`${error}`}
const hashing=await bcrypt.hash(parser.data.password,10);
const insertion=await sql.query( " INSERT INTO users(password,id,email,association) VALUES($1,$2,$3,$4) RETURNING id ",[hashing,parser.data.id,parser.data.association,parser.data.email])// At this point the user's record will be unverified
if(!insertion[0].id){throw new Error}
}
catch(err:any|Error){
return {error:err};
}

redirect("/main");
}





export async function checkEmail(email:string){
    console.log("Wil just use my own email for now")
    const {data,error}=await resend.emails.send({
        from: 'onboarding@resend.dev',
  to: 'switchaddress26@email.com',
  subject: 'Test',
  html: '<p>It works</p>',
    })
    if(error) return {error:"Could not test email"}
    if(data) {
        const checkDb=await sql.query('SELECT * FROM users WHERE email = $1',[email])
if(!checkDb[0])return false
  const {data,error}=await resend.emails.send({
        from: 'onboarding@resend.dev',
  to: 'switchaddress26@email.com',
  subject: 'Test',
  html: '<p>Log in into account</p>',
    })
    if(error)return {error:"There was an error please retry again"}
    else {
        const newToken=await createToken(checkDb[0].id)
        const cookieStore=await cookies();
        cookieStore.set('session',newToken,{
httpOnly:true,
maxAge:60*60*24*7,
path:"/",
secure:true,
sameSite:"lax"
        })

    }
    }

}

