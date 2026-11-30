'use server'
import {neon} from "@neondatabase/serverless"
import z from "zod";
const sql = neon(process.env.DATABASE_URL!);
export async function  loginAction(prevState:null,data:FormData){
const dataObject={id:data.get("user_id") ,
password:data.get("user_password")
}
const schema=z.object({id:z.string(),password:z.string()});
const parser=schema.safeParse(dataObject);

if(parser.success==true){
const getHashedPass=await sql.query('SELECT * FROM users WHERE id =$1',[parser.id])

}
}