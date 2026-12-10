import { IUser } from "@/types/user.types";
import mongoose, { Document } from "mongoose";
import bcrypt from 'bcrypt'

export interface userDocument extends Omit<IUser,'_id'> , Document{
    comparePassword(candidatePss:string):boolean
}
const userSchema = new mongoose.Schema<userDocument>({
    name: {
        type:String,
        trim:true,
        required:[true,'name is required']
    },
    email: {
        type:String,
        trim:true,
        required:[true,'email is required']
    },
    password: {
        type:String,
        required:[true,'password is required'],
        minLength:[6,'min 6 character required']
    },
    mobile:{
        type:String,
        minlength:[10,'Minimum 10 character required'],
        maxlength:[10,"Maximum 10 character required"]
    },

},{timestamps:true}) 

userSchema.pre("save",function():void{
    if(!this.isModified('password')) return 
    this.password = bcrypt.hashSync(this.password,10)
})

userSchema.methods.comparePassword = function(candidatePss:string):boolean{
    return bcrypt.compareSync(candidatePss,this.password)
}

const userModel =  mongoose.model('user',userSchema)
export default userModel